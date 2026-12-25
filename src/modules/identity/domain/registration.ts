export interface Registration {
  email: string;
  password: string;
  organizationName: string;
}

export function parseRegistration(value: unknown): Registration | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return undefined;
  const body = value as Record<string, unknown>;
  if (
    typeof body.email !== 'string' ||
    typeof body.password !== 'string' ||
    typeof body.organizationName !== 'string'
  )
    return undefined;
  const email = body.email.trim().toLowerCase();
  const organizationName = body.organizationName.trim();
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    body.password.length < 12 ||
    new TextEncoder().encode(body.password).length > 512 ||
    !organizationName ||
    organizationName.length > 120
  )
    return undefined;
  return { email, password: body.password, organizationName };
}
