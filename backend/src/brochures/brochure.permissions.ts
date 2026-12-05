import { WorkflowPermissions } from '../common/workflow/publication-workflow.js';
import { PermissionCode as P } from '../permissions/permission-code.enum.js';

export const BROCHURE_PERMISSIONS: WorkflowPermissions = {
  update: P.BROCHURE_UPDATE,
  publish: P.BROCHURE_PUBLISH,
  delete: P.BROCHURE_DELETE,
};
