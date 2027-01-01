#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/133aed3bdb7adf7b476822108180a1d4413bcf79acb6562fa2611d30080c2b9c/contract';
import endContract from '../../snapshots/133aed3bdb7adf7b476822108180a1d4413bcf79acb6562fa2611d30080c2b9c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/53bddfc1c7a7408b09586a13afd474c27baca87ef682fccc07532c04449b5dca/contract';
import startContract from '../../snapshots/53bddfc1c7a7408b09586a13afd474c27baca87ef682fccc07532c04449b5dca/contract.json' with { type: 'json' };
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
      this.createTable({
        schema: 'public',
        table: 'AdminAuditLog',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('adminUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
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
            'AdminAuditLog_action_check_3727a6df',
            sql`"action" IN ('ADMIN_LOGIN', 'ADMIN_LOGOUT', 'ADMIN_PROFILE_UPDATED', 'ADMIN_PASSWORD_CHANGED', 'CLIENT_UPDATED', 'PROJECT_CREATED', 'PROJECT_UPDATED', 'ENQUIRY_CONVERTED', 'BUSINESS_PROFILE_UPDATED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'BusinessProfile',
        columns: [
          col('address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('businessName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('contactEmail', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('contactPhone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('singletonKey', 'text', {
            notNull: true,
            default: lit('DEFAULT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('tagline', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedByAdminUserId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('website', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'BusinessProfile_singleton_key_default_85ffb9de',
            sql`"singletonKey" = 'DEFAULT'`,
          ),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'AdminUser',
        column: col('displayName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'BusinessProfile',
        constraint: 'BusinessProfile_singletonKey_key',
        columns: ['singletonKey'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AdminAuditLog',
        index: 'AdminAuditLog_action_createdAt_a6d20b4b',
        columns: ['action', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AdminAuditLog',
        index: 'AdminAuditLog_adminUserId_createdAt_ffd56a6d',
        columns: ['adminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AdminAuditLog',
        index: 'AdminAuditLog_createdAt_9575dbd7',
        columns: ['createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AdminAuditLog',
        index: 'AdminAuditLog_targetType_createdAt_b1555ac0',
        columns: ['targetType', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BusinessProfile',
        index: 'BusinessProfile_updatedByAdminUserId_0a4318fb',
        columns: ['updatedByAdminUserId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AdminAuditLog',
        foreignKey: {
          name: 'AdminAuditLog_adminUserId_fkey',
          columns: ['adminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BusinessProfile',
        foreignKey: {
          name: 'BusinessProfile_updatedByAdminUserId_fkey',
          columns: ['updatedByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
