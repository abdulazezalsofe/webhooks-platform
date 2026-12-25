import assert from 'node:assert/strict';
import { test } from 'node:test';
import { permits, type Permission } from './permissions.js';

test('approved permission matrix denies unlisted actions and unknown roles', () => {
  const all = ['Owner', 'Admin', 'Developer', 'Viewer'];
  const writers = ['Owner', 'Admin', 'Developer'];
  const admins = ['Owner', 'Admin'];
  const matrix: [Permission, string[]][] = [
    ['organization.read', all],
    ['organization.delete', ['Owner']],
    ['organization.transfer', ['Owner']],
    ['membership.read', admins],
    ['membership.manage', admins],
    ['project.read', all],
    ['project.write', writers],
    ['source.read', all],
    ['source.write', writers],
    ['destination.read', all],
    ['destination.write', writers],
    ['rule.read', all],
    ['rule.write', writers],
    ['apiKey.manage', writers],
    ['delivery.read', all],
    ['replay.execute', writers],
    ['audit.read', admins],
  ];
  for (const [permission, allowed] of matrix) {
    for (const role of [...all, 'unknown'])
      assert.equal(
        permits(role, permission),
        allowed.includes(role),
        `${permission} ${role}`,
      );
  }
  assert.equal(permits('Owner', 'unknown' as Permission), false);
});
