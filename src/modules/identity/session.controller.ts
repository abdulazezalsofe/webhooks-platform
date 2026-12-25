import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { AuthThrottle } from './infrastructure/auth-throttle.js';
import {
  SessionService,
  sessionCookie,
  type SessionRequest,
} from './session.service.js';

export interface CookieResponse {
  cookie(
    name: string,
    value: string,
    options: {
      httpOnly: boolean;
      secure: boolean;
      sameSite: 'strict';
      path: string;
      maxAge?: number;
    },
  ): void;
  clearCookie(
    name: string,
    options: {
      httpOnly: boolean;
      secure: boolean;
      sameSite: 'strict';
      path: string;
    },
  ): void;
}
export const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict' as const,
  path: '/',
};

@Controller('v1/auth')
export class SessionController {
  constructor(
    private readonly sessions: SessionService,
    private readonly throttle: AuthThrottle,
  ) {}

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: unknown,
    @Req() request: SessionRequest,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    requireJson(request);
    const input =
      body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
    const email =
      typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    await this.throttle.consume(request.socket.remoteAddress, email);
    if (
      !email ||
      email.length > 254 ||
      typeof input.password !== 'string' ||
      input.password.length > 512
    )
      throw new BadRequestException('Invalid login');
    const result = await this.sessions.login(email, input.password);
    response.cookie(sessionCookie, result.session, {
      ...cookieOptions,
      maxAge: 12 * 60 * 60 * 1000,
    });
    return { csrfToken: result.csrfToken };
  }

  @Post('logout')
  @HttpCode(200)
  async logout(
    @Req() request: SessionRequest,
    @Res({ passthrough: true }) response: CookieResponse,
  ) {
    await this.sessions.revoke(request);
    response.clearCookie(sessionCookie, cookieOptions);
    return { status: 'logged_out' };
  }
}

export function requireJson(request: SessionRequest): void {
  if (
    request.headers['content-type']?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  ) {
    throw new UnsupportedMediaTypeException();
  }
}
