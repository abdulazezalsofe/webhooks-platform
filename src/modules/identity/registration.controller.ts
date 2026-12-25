import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { RegistrationService } from './registration.service.js';
import { AuthThrottle } from './infrastructure/auth-throttle.js';
import {
  SessionService,
  sessionCookie,
  type SessionRequest,
} from './session.service.js';
import {
  cookieOptions,
  requireJson,
  type CookieResponse,
} from './session.controller.js';

@Controller('v1/auth')
export class RegistrationController {
  constructor(
    private readonly registration: RegistrationService,
    private readonly sessions: SessionService,
    private readonly throttle: AuthThrottle,
  ) {}

  @Post('register')
  async register(
    @Body() body: unknown,
    @Req() request: SessionRequest,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    requireJson(request);
    const email =
      body &&
      typeof body === 'object' &&
      'email' in body &&
      typeof body.email === 'string'
        ? body.email
        : undefined;
    await this.throttle.consume(request.socket.remoteAddress, email);
    const result = await this.registration.register(body);
    const session = await this.sessions.issue(result.userId);
    response.cookie(sessionCookie, session.session, {
      ...cookieOptions,
      maxAge: 12 * 60 * 60 * 1000,
    });
    return { ...result, csrfToken: session.csrfToken };
  }
}
