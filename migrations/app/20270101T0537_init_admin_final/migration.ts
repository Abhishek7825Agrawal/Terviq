#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/7014a0d540aac2ca6f18f9e8150b10e07cdb4e9c0731f14289e0db46991fcf3e/contract';
import endContract from '../../snapshots/7014a0d540aac2ca6f18f9e8150b10e07cdb4e9c0731f14289e0db46991fcf3e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c4ef01af6fcf589a5064e1f31eab03dd0db879200a94ba54757b274cb5747341/contract';
import startContract from '../../snapshots/c4ef01af6fcf589a5064e1f31eab03dd0db879200a94ba54757b274cb5747341/contract.json' with { type: 'json' };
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
        table: 'AdminSession',
        columns: [
          col('adminUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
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
        table: 'AdminUser',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isActive', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('AdminUser_email_normalized_ab708446', sql`email = lower(btrim(email))`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'EnquiryStatusChange',
        columns: [
          col('adminUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('changedAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('enquiryId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('newStatus', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('previousStatus', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'EnquiryStatusChange_newStatus_check_5b120244',
            sql`"newStatus" IN ('NEW', 'CONTACTED', 'IN_DISCUSSION', 'PROPOSAL_SENT', 'CONVERTED', 'REJECTED')`,
          ),
          checkExpression(
            'EnquiryStatusChange_previousStatus_check_8d96bbb3',
            sql`"previousStatus" IN ('NEW', 'CONTACTED', 'IN_DISCUSSION', 'PROPOSAL_SENT', 'CONVERTED', 'REJECTED')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'AdminSession',
        constraint: 'AdminSession_tokenHash_key',
        columns: ['tokenHash'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'AdminUser',
        constraint: 'AdminUser_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AdminSession',
        index: 'AdminSession_adminUserId_expiresAt_707e5a27',
        columns: ['adminUserId', 'expiresAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'AdminSession',
        index: 'AdminSession_expiresAt_idx_6b6b8c10',
        columns: ['expiresAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryStatusChange',
        index: 'EnquiryStatusChange_adminUserId_changedAt_41dd522d',
        columns: ['adminUserId', 'changedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryStatusChange',
        index: 'EnquiryStatusChange_enquiryId_changedAt_a8db3c82',
        columns: ['enquiryId', 'changedAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'AdminSession',
        foreignKey: {
          name: 'AdminSession_adminUserId_fkey',
          columns: ['adminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryStatusChange',
        foreignKey: {
          name: 'EnquiryStatusChange_adminUserId_fkey',
          columns: ['adminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryStatusChange',
        foreignKey: {
          name: 'EnquiryStatusChange_enquiryId_fkey',
          columns: ['enquiryId'],
          references: { schema: 'public', table: 'Enquiry', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
