import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const UPLOAD_TMP_DIR = join(tmpdir(), 'daara-uploads');
mkdirSync(UPLOAD_TMP_DIR, { recursive: true });
