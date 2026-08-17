import { SetMetadata } from '@nestjs/common';

export const AUDIT_ACTION_KEY = 'auditAction';
export const AUDIT_ENTITY_KEY = 'auditEntity';

export const Audit = (action: string, entity: string) =>
  SetMetadata(AUDIT_ACTION_KEY, { action, entity });
