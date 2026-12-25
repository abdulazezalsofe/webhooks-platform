export type Role = 'Owner' | 'Admin' | 'Developer' | 'Viewer';

const grants = {
  'organization.read': ['Owner', 'Admin', 'Developer', 'Viewer'],
  'organization.delete': ['Owner'],
  'organization.transfer': ['Owner'],
  'membership.read': ['Owner', 'Admin'],
  'membership.manage': ['Owner', 'Admin'],
  'project.read': ['Owner', 'Admin', 'Developer', 'Viewer'],
  'project.write': ['Owner', 'Admin', 'Developer'],
  'source.read': ['Owner', 'Admin', 'Developer', 'Viewer'],
  'source.write': ['Owner', 'Admin', 'Developer'],
  'destination.read': ['Owner', 'Admin', 'Developer', 'Viewer'],
  'destination.write': ['Owner', 'Admin', 'Developer'],
  'rule.read': ['Owner', 'Admin', 'Developer', 'Viewer'],
  'rule.write': ['Owner', 'Admin', 'Developer'],
  'apiKey.manage': ['Owner', 'Admin', 'Developer'],
  'delivery.read': ['Owner', 'Admin', 'Developer', 'Viewer'],
  'replay.execute': ['Owner', 'Admin', 'Developer'],
  'audit.read': ['Owner', 'Admin'],
} satisfies Record<string, Role[]>;

export type Permission = keyof typeof grants;

export function permits(role: string, permission: Permission): boolean {
  return (
    Object.hasOwn(grants, permission) &&
    (grants[permission] as string[]).includes(role)
  );
}
