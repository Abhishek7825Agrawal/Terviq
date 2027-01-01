#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1a96c524897a7d6f7664ad92f9ec6b94c935a78bc19eff2d2e3f2d402f297b80/contract';
import endContract from '../../snapshots/1a96c524897a7d6f7664ad92f9ec6b94c935a78bc19eff2d2e3f2d402f297b80/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7014a0d540aac2ca6f18f9e8150b10e07cdb4e9c0731f14289e0db46991fcf3e/contract';
import startContract from '../../snapshots/7014a0d540aac2ca6f18f9e8150b10e07cdb4e9c0731f14289e0db46991fcf3e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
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
        table: 'EnquiryFollowUp',
        columns: [
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('completedByAdminUserId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdByAdminUserId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('enquiryId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('scheduledFor', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'EnquiryFollowUp_completion_actor_consistent_4dba47c1',
            sql`("completedAt" IS NULL) = ("completedByAdminUserId" IS NULL)`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'EnquiryInternalNote',
        columns: [
          col('adminUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('body', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('enquiryId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryFollowUp',
        index: 'EnquiryFollowUp_completedByAdminUserId_completedAt_69f0519f',
        columns: ['completedByAdminUserId', 'completedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryFollowUp',
        index: 'EnquiryFollowUp_createdByAdminUserId_createdAt_3c703351',
        columns: ['createdByAdminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryFollowUp',
        index: 'EnquiryFollowUp_enquiryId_completedAt_f04ccc26',
        columns: ['enquiryId', 'completedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryFollowUp',
        index: 'EnquiryFollowUp_enquiryId_scheduledFor_cb158fb1',
        columns: ['enquiryId', 'scheduledFor'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryInternalNote',
        index: 'EnquiryInternalNote_adminUserId_createdAt_ffd56a6d',
        columns: ['adminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'EnquiryInternalNote',
        index: 'EnquiryInternalNote_enquiryId_createdAt_46b42754',
        columns: ['enquiryId', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryFollowUp',
        foreignKey: {
          name: 'EnquiryFollowUp_completedByAdminUserId_fkey',
          columns: ['completedByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryFollowUp',
        foreignKey: {
          name: 'EnquiryFollowUp_createdByAdminUserId_fkey',
          columns: ['createdByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryFollowUp',
        foreignKey: {
          name: 'EnquiryFollowUp_enquiryId_fkey',
          columns: ['enquiryId'],
          references: { schema: 'public', table: 'Enquiry', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryInternalNote',
        foreignKey: {
          name: 'EnquiryInternalNote_adminUserId_fkey',
          columns: ['adminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'EnquiryInternalNote',
        foreignKey: {
          name: 'EnquiryInternalNote_enquiryId_fkey',
          columns: ['enquiryId'],
          references: { schema: 'public', table: 'Enquiry', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
