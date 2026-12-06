import { WorkflowPermissions } from '../common/workflow/publication-workflow.js';
import { PermissionCode as P } from '../permissions/permission-code.enum.js';

export const PRAYER_SCHEDULE_PERMISSIONS: WorkflowPermissions = {
  update: P.PRAYER_SCHEDULE_UPDATE,
  publish: P.PRAYER_SCHEDULE_PUBLISH,
  delete: P.PRAYER_SCHEDULE_DELETE,
};
