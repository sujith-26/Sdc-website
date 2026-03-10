import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

/**
 * Delete an uploaded file by its /uploads/... path.
 * Silently ignores missing files or empty paths.
 */
export async function removeUploadedFile(filePath) {
  if (!filePath) return;
  try {
    // Resolve only within uploads dir (path traversal guard)
    const resolved = path.resolve(uploadsDir, filePath.replace(/^\/uploads\//, ''));
    if (!resolved.startsWith(uploadsDir)) return;
    await fs.unlink(resolved);
  } catch {
    // File already gone or never existed — ignore
  }
}
