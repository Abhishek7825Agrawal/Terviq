#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4ae1b860d4f25642f9794ac5fbcc2651fd9b879e484007522cf0246e16b1d0c1/contract';
import endContract from '../../snapshots/4ae1b860d4f25642f9794ac5fbcc2651fd9b879e484007522cf0246e16b1d0c1/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/88d575228633e60b35382f4bb44ab1b7b6a83854c966cf110c2bae8a6f6d486b/contract';
import startContract from '../../snapshots/88d575228633e60b35382f4bb44ab1b7b6a83854c966cf110c2bae8a6f6d486b/contract.json' with { type: 'json' };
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
        constraint: 'AdminAuditLog_action_check_f38d4e88',
      }),
      this.dropCheckConstraint({
        schema: 'public',
        table: 'ClientAuditLog',
        constraint: 'ClientAuditLog_action_check_7be81c53',
      }),
      this.createTable({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        columns: [
          col('adminResponse', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('clientId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('clientUserId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('deliverableId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('projectId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('resolvedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('reviewedByAdminUserId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('OPEN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'DeliverableRevisionRequest_status_check_36100c22',
            sql`"status" IN ('OPEN', 'IN_REVIEW', 'RESOLVED', 'DECLINED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ProjectDeliverable',
        columns: [
          col('byteSize', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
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
          col('deliverableKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('milestoneId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('mimeType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('originalFileName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('projectId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('reviewStatus', 'text', {
            notNull: true,
            default: lit('PENDING_REVIEW'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('reviewedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('reviewedByClientUserId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sha256Checksum', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('storageKey', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('version', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'ProjectDeliverable_byteSize_positive_49bcfd42',
            sql`"byteSize" IS NULL OR "byteSize" > 0`,
          ),
          checkExpression(
            'ProjectDeliverable_reviewStatus_check_251b9ad9',
            sql`"reviewStatus" IN ('PENDING_REVIEW', 'APPROVED', 'REVISION_REQUESTED')`,
          ),
          checkExpression(
            'ProjectDeliverable_review_actor_consistent_3b114249',
            sql`("reviewedAt" IS NULL) = ("reviewedByClientUserId" IS NULL)`,
          ),
          checkExpression(
            'ProjectDeliverable_review_status_consistent_9d8b4986',
            sql`("reviewStatus" = 'PENDING_REVIEW' AND "reviewedAt" IS NULL) OR ("reviewStatus" IN ('APPROVED', 'REVISION_REQUESTED') AND "reviewedAt" IS NOT NULL)`,
          ),
          checkExpression(
            'ProjectDeliverable_storage_metadata_consistent_ccf59ef5',
            sql`("storageKey" IS NULL) = ("originalFileName" IS NULL) AND ("storageKey" IS NULL) = ("mimeType" IS NULL) AND ("storageKey" IS NULL) = ("byteSize" IS NULL) AND ("storageKey" IS NULL) = ("sha256Checksum" IS NULL)`,
          ),
          checkExpression('ProjectDeliverable_version_positive_efd86c31', sql`"version" >= 1`),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'ProjectMilestone',
        columns: [
          col('completedAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('createdByAdminUserId', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('dueDate', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('progress', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('projectId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sortOrder', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('startDate', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('PLANNED'),
            codecRef: { codecId: 'pg/text@1' },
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
            'ProjectMilestone_dates_order_ccc45f3b',
            sql`"startDate" IS NULL OR "dueDate" IS NULL OR "dueDate" >= "startDate"`,
          ),
          checkExpression(
            'ProjectMilestone_progress_range_6593f215',
            sql`"progress" >= 0 AND "progress" <= 100`,
          ),
          checkExpression(
            'ProjectMilestone_sortOrder_non_negative_79ae4628',
            sql`"sortOrder" >= 0`,
          ),
          checkExpression(
            'ProjectMilestone_status_check_8283e992',
            sql`"status" IN ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED')`,
          ),
        ],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'AdminAuditLog',
        constraint: 'AdminAuditLog_action_check_e587bdc0',
        expression: sql`"action" IN ('ADMIN_LOGIN', 'ADMIN_LOGOUT', 'ADMIN_PROFILE_UPDATED', 'ADMIN_PASSWORD_CHANGED', 'CLIENT_UPDATED', 'CLIENT_PORTAL_ACCESS_PROVISIONED', 'CLIENT_PORTAL_ACCESS_UPDATED', 'PROJECT_CREATED', 'PROJECT_UPDATED', 'MILESTONE_CREATED', 'MILESTONE_UPDATED', 'DELIVERABLE_CREATED', 'DELIVERABLE_UPDATED', 'REVISION_REQUEST_UPDATED', 'ENQUIRY_CONVERTED', 'BUSINESS_PROFILE_UPDATED')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'ClientAuditLog',
        constraint: 'ClientAuditLog_action_check_5c182272',
        expression: sql`"action" IN ('PORTAL_LOGIN', 'PORTAL_LOGOUT', 'PORTAL_PASSWORD_CHANGED', 'PORTAL_PROFILE_UPDATED', 'DELIVERABLE_APPROVED', 'REVISION_REQUEST_SUBMITTED')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'ClientUser',
        constraint: 'ClientUser_id_clientId_key',
        columns: ['id', 'clientId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Project',
        constraint: 'Project_id_clientId_key',
        columns: ['id', 'clientId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ProjectDeliverable',
        constraint: 'ProjectDeliverable_id_projectId_key',
        columns: ['id', 'projectId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ProjectDeliverable',
        constraint: 'ProjectDeliverable_projectId_deliverableKey_version_key',
        columns: ['projectId', 'deliverableKey', 'version'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ProjectDeliverable',
        constraint: 'ProjectDeliverable_storageKey_key',
        columns: ['storageKey'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'ProjectMilestone',
        constraint: 'ProjectMilestone_id_projectId_key',
        columns: ['id', 'projectId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_clientId_status_a85608f5',
        columns: ['clientId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_clientUserId_clientId_idx_2064d573',
        columns: ['clientUserId', 'clientId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_clientUserId_createdAt_cd534c8e',
        columns: ['clientUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_deliverableId_createdAt_83d1a636',
        columns: ['deliverableId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_deliverableId_projectId_idx_2303241d',
        columns: ['deliverableId', 'projectId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_projectId_clientId_idx_d034df3a',
        columns: ['projectId', 'clientId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_projectId_createdAt_d2d6484f',
        columns: ['projectId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        index: 'DeliverableRevisionRequest_reviewedByAdminUserId_ae5f96ea',
        columns: ['reviewedByAdminUserId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_clientId_reviewStatus_6626d432',
        columns: ['clientId', 'reviewStatus'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_createdByAdminUserId_createdAt_3c703351',
        columns: ['createdByAdminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_milestoneId_projectId_e3ea4f2b',
        columns: ['milestoneId', 'projectId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_projectId_clientId_idx_d034df3a',
        columns: ['projectId', 'clientId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_projectId_createdAt_d2d6484f',
        columns: ['projectId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_projectId_reviewStatus_5bf0f5d3',
        columns: ['projectId', 'reviewStatus'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectDeliverable',
        index: 'ProjectDeliverable_reviewedByClientUserId_clientId_6b0279e9',
        columns: ['reviewedByClientUserId', 'clientId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectMilestone',
        index: 'ProjectMilestone_createdByAdminUserId_createdAt_3c703351',
        columns: ['createdByAdminUserId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectMilestone',
        index: 'ProjectMilestone_dueDate_idx_fb527616',
        columns: ['dueDate'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectMilestone',
        index: 'ProjectMilestone_projectId_sortOrder_853b79e8',
        columns: ['projectId', 'sortOrder'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ProjectMilestone',
        index: 'ProjectMilestone_projectId_status_57a5993e',
        columns: ['projectId', 'status'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        foreignKey: {
          name: 'DeliverableRevisionRequest_clientId_fkey',
          columns: ['clientId'],
          references: { schema: 'public', table: 'Client', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        foreignKey: {
          name: 'DeliverableRevisionRequest_clientUserId_clientId_fkey',
          columns: ['clientUserId', 'clientId'],
          references: { schema: 'public', table: 'ClientUser', columns: ['id', 'clientId'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        foreignKey: {
          name: 'DeliverableRevisionRequest_deliverableId_projectId_fkey',
          columns: ['deliverableId', 'projectId'],
          references: {
            schema: 'public',
            table: 'ProjectDeliverable',
            columns: ['id', 'projectId'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        foreignKey: {
          name: 'DeliverableRevisionRequest_projectId_clientId_fkey',
          columns: ['projectId', 'clientId'],
          references: { schema: 'public', table: 'Project', columns: ['id', 'clientId'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'DeliverableRevisionRequest',
        foreignKey: {
          name: 'DeliverableRevisionRequest_reviewedByAdminUserId_fkey',
          columns: ['reviewedByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectDeliverable',
        foreignKey: {
          name: 'ProjectDeliverable_clientId_fkey',
          columns: ['clientId'],
          references: { schema: 'public', table: 'Client', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectDeliverable',
        foreignKey: {
          name: 'ProjectDeliverable_createdByAdminUserId_fkey',
          columns: ['createdByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectDeliverable',
        foreignKey: {
          name: 'ProjectDeliverable_milestoneId_projectId_fkey',
          columns: ['milestoneId', 'projectId'],
          references: { schema: 'public', table: 'ProjectMilestone', columns: ['id', 'projectId'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectDeliverable',
        foreignKey: {
          name: 'ProjectDeliverable_projectId_clientId_fkey',
          columns: ['projectId', 'clientId'],
          references: { schema: 'public', table: 'Project', columns: ['id', 'clientId'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectDeliverable',
        foreignKey: {
          name: 'ProjectDeliverable_reviewedByClientUserId_clientId_fkey',
          columns: ['reviewedByClientUserId', 'clientId'],
          references: { schema: 'public', table: 'ClientUser', columns: ['id', 'clientId'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectMilestone',
        foreignKey: {
          name: 'ProjectMilestone_createdByAdminUserId_fkey',
          columns: ['createdByAdminUserId'],
          references: { schema: 'public', table: 'AdminUser', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ProjectMilestone',
        foreignKey: {
          name: 'ProjectMilestone_projectId_fkey',
          columns: ['projectId'],
          references: { schema: 'public', table: 'Project', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
