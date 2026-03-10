import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename(_req, file, cb) {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
const allowedFileTypes = /jpeg|jpg|png|gif|webp|pdf|doc|docx|ppt|pptx|xls|xlsx|zip/;

// Upload middleware for images only (gallery, team photos, event images)
export const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter(_req, file, cb) {
    const ext = allowedImageTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = allowedImageTypes.test(file.mimetype.split('/')[1]);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files (jpeg, jpg, png, gif, webp) are allowed'));
  },
});

// Upload middleware for resources (documents, slides, etc.)
export const uploadFile = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
  fileFilter(_req, file, cb) {
    const ext = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    if (ext) return cb(null, true);
    cb(new Error('File type not allowed'));
  },
});

/**
 * Middleware to optimize uploaded images using sharp.
 * Resizes images to max 1920px wide, converts to JPEG 80% quality.
 * Runs AFTER multer, only if req.file is an image.
 */
export const optimizeImage = async (req, _res, next) => {
  if (!req.file) return next();

  const ext = path.extname(req.file.filename).toLowerCase();
  // Skip GIFs (animated) and already-small files (< 100KB)
  if (ext === '.gif' || req.file.size < 100 * 1024) return next();

  const inputPath = req.file.path;
  const optimizedName = `opt-${req.file.filename.replace(ext, '.jpg')}`;
  const outputPath = path.join(path.dirname(inputPath), optimizedName);

  try {
    await sharp(inputPath)
      .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toFile(outputPath);

    // Remove original, update req.file to point to optimized version
    fs.unlinkSync(inputPath);
    req.file.filename = optimizedName;
    req.file.path = outputPath;
    req.file.size = fs.statSync(outputPath).size;
  } catch {
    // If optimization fails, keep original
  }

  next();
};
