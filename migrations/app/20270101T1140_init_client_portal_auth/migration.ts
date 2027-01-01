#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/133aed3bdb7adf7b476822108180a1d4413bcf79acb6562fa2611d30080c2b9c/contract';
import startContract from '../../snapshots/133aed3bdb7adf7b476822108180a1d4413bcf79acb6562fa2611d30080c2b9c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/88d575228633e60b35382f4bb44ab1b7b6a83854c966cf110c2bae8a6f6d486b/contract';
import endContract from '../../snapshots/88d575228633e60b35382f4bb44ab1b7b6a83854c966cf110c2bae8a6f6d486b/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'AdminAuditLog',
        constraint: 'AdminAuditLog_action_check_3727a6df',
      }),
      this.createTable({
        schema: 'public',
        table: 'ClientAuditLog',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('clientId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('clientUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('summary', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('targetId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('targetType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ClientAuditLog_action_check_7be81c53',
            sql`"action" IN ('PORTAL_LOGIN', 'PORTAL_LOGOUT', 'PORTAL_PASSWORD_CHANGED', 'PORTAL_PROFILE_UPDATED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ClientSession',
        columns: [
          col('clientUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expiresAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('revokedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('tokenHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ClientUser',
        columns: [
          col('clientId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdByAdminUserId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('displayName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('lastLoginAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('ClientUser_email_normalized_ab708446', sql`email = lower(btrim(email))`),
        ],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'AdminAuditLog',
        constraint: 'AdminAuditLog_action_check_f38d4e88',
        expression: sql`"action" IN ('ADMIN_LOGIN', 'ADMIN_LOGOUT', 'ADMIN_PROFILE_UPDATED', 'ADMIN_PASSWORD_CHANGED', 'CLIENT_UPDATED', 'CLIENT_PORTAL_ACCESS_PROVISIONED', 'CLIENT_PORTAL_ACCESS_UPDATED', 'PROJECT_CREATED', 'PROJECT_UPDATED', 'ENQUIRY_CONVERTED', 'BUSINESS_PROFILE_UPDATED')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'ClientSession',
        constraint: 'ClientSession_tokenHash_key',
        columns: ['tokenHash'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ClientUser',
        constraint: 'ClientUser_clientId_key',
        columns: ['clientId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ClientUser',
        constraint: 'ClientUser_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientAuditLog',
        index: 'ClientAuditLog_action_createdAt_a6d20b4b',
        columns: ['action', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientAuditLog',
        index: 'ClientAuditLog_clientId_createdAt_99c37b02',
        columns: ['clientId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientAuditLog',
        index: 'ClientAuditLog_clientUserId_createdAt_cd534c8e',
        columns: ['clientUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientAuditLog',
        index: 'ClientAuditLog_createdAt_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientSession',
        index: 'ClientSession_clientUserId_expiresAt_c6653a65',
        columns: ['clientUserId', 'expiresAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientSession',
        index: 'ClientSession_expiresAt_idx_6b6b8c10',
        columns: ['expiresAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientUser',
        index: 'ClientUser_createdByAdminUserId_createdAt_3c703351',
        columns: ['createdByAdminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ClientUser',
        index: 'ClientUser_isActive_createdAt_e8525251',
        columns: ['isActive', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClientAuditLog',
        foreignKey: {
          name: 'ClientAuditLog_clientId_fkey',
          columns: ['clientId'],
          references: { schema: 'public', table: 'Client', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClientAuditLog',
        foreignKey: {
          name: 'ClientAuditLog_clientUserId_fkey',
          columns: ['clientUserId'],
          references: { schema: 'public', table: 'ClientUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClientSession',
        foreignKey: {
          name: 'ClientSession_clientUserId_fkey',
          columns: ['clientUserId'],
          references: { schema: 'public', table: 'ClientUser', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClientUser',
        foreignKey: {
          name: 'ClientUser_createdByAdminUserId_fkey',
          columns: ['createdByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ClientUser',
        foreignKey: {
          name: 'ClientUser_clientId_fkey',
          columns: ['clientId'],
          references: { schema: 'public', table: 'Client', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
