#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1a96c524897a7d6f7664ad92f9ec6b94c935a78bc19eff2d2e3f2d402f297b80/contract';
import startContract from '../../snapshots/1a96c524897a7d6f7664ad92f9ec6b94c935a78bc19eff2d2e3f2d402f297b80/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/53bddfc1c7a7408b09586a13afd474c27baca87ef682fccc07532c04449b5dca/contract';
import endContract from '../../snapshots/53bddfc1c7a7408b09586a13afd474c27baca87ef682fccc07532c04449b5dca/contract.json' with { type: 'json' };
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
        table: 'Client',
        columns: [
          col('clientNumber', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdByAdminUserId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('primaryContactName', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sourceEnquiryId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('website', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Project',
        columns: [
          col('budgetAmount', 'numeric', { codecRef: { codecId: 'pg/numeric-bignumber@1' } }),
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
          col('currencyCode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('progress', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('projectNumber', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('startDate', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('PLANNED'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('targetDate', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Project_budget_currency_paired_7aa9278a',
            sql`("budgetAmount" IS NULL) = ("currencyCode" IS NULL)`,
          ),
          checkExpression(
            'Project_budget_non_negative_9143f249',
            sql`"budgetAmount" IS NULL OR "budgetAmount" >= 0`,
          ),
          checkExpression(
            'Project_currencyCode_iso3_c65bc210',
            sql`"currencyCode" IS NULL OR "currencyCode" ~ '^[A-Z]{3}$'`,
          ),
          checkExpression(
            'Project_dates_order_fc4d6ab4',
            sql`"startDate" IS NULL OR "targetDate" IS NULL OR "targetDate" >= "startDate"`,
          ),
          checkExpression(
            'Project_progress_range_6593f215',
            sql`"progress" >= 0 AND "progress" <= 100`,
          ),
          checkExpression(
            'Project_status_check_8387aa18',
            sql`"status" IN ('PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Client',
        constraint: 'Client_clientNumber_key',
        columns: ['clientNumber'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Client',
        constraint: 'Client_sourceEnquiryId_key',
        columns: ['sourceEnquiryId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Project',
        constraint: 'Project_projectNumber_key',
        columns: ['projectNumber'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Client',
        index: 'Client_createdByAdminUserId_createdAt_3c703351',
        columns: ['createdByAdminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Client',
        index: 'Client_email_idx_46df9cad',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Project',
        index: 'Project_clientId_status_a85608f5',
        columns: ['clientId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Project',
        index: 'Project_createdByAdminUserId_createdAt_3c703351',
        columns: ['createdByAdminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Project',
        index: 'Project_status_updatedAt_29f913bb',
        columns: ['status', 'updatedAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Client',
        foreignKey: {
          name: 'Client_createdByAdminUserId_fkey',
          columns: ['createdByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Client',
        foreignKey: {
          name: 'Client_sourceEnquiryId_fkey',
          columns: ['sourceEnquiryId'],
          references: { schema: 'public', table: 'Enquiry', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Project',
        foreignKey: {
          name: 'Project_clientId_fkey',
          columns: ['clientId'],
          references: { schema: 'public', table: 'Client', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Project',
        foreignKey: {
          name: 'Project_createdByAdminUserId_fkey',
          columns: ['createdByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
