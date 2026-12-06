import { WorkflowPermissions } from '../common/workflow/publication-workflow.js';
import { PermissionCode as P } from '../permissions/permission-code.enum.js';

export const VIDEO_PERMISSIONS: WorkflowPermissions = {
  update: P.VIDEO_UPDATE,
  publish: P.VIDEO_PUBLISH,
  delete: P.VIDEO_DELETE,
};
