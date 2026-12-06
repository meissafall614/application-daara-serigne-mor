import { WorkflowPermissions } from '../common/workflow/publication-workflow.js';
import { PermissionCode as P } from '../permissions/permission-code.enum.js';

export const ANNOUNCEMENT_PERMISSIONS: WorkflowPermissions = {
  update: P.ANNOUNCEMENT_UPDATE,
  publish: P.ANNOUNCEMENT_PUBLISH,
  delete: P.ANNOUNCEMENT_DELETE,
};
