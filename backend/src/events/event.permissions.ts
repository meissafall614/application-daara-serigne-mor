import { WorkflowPermissions } from '../common/workflow/publication-workflow.js';
import { PermissionCode as P } from '../permissions/permission-code.enum.js';

export const EVENT_PERMISSIONS: WorkflowPermissions = {
  update: P.EVENT_UPDATE,
  publish: P.EVENT_PUBLISH,
  delete: P.EVENT_DELETE,
};
