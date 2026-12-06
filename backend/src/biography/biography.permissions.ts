import { WorkflowPermissions } from '../common/workflow/publication-workflow.js';
import { PermissionCode as P } from '../permissions/permission-code.enum.js';

export const BIOGRAPHY_PERMISSIONS: WorkflowPermissions = {
  update: P.BIOGRAPHY_UPDATE,
  publish: P.BIOGRAPHY_PUBLISH,
  delete: P.BIOGRAPHY_DELETE,
};
