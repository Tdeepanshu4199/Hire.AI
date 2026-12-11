import multer from 'multer';
import { AppError } from '../utils/AppError.js';

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (file.mimetype !== 'application/pdf') {
      return cb(
        new AppError('Only PDF files (.pdf) are accepted for resume uploads.', 400, 'INVALID_FILE_TYPE')
      );
    }
    return cb(null, true);
  },
});

export function verifyPdfMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) {
    return false;
  }
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

export function uploadResumePdf(req, res, next) {
  upload.single('resume')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(
            new AppError(
              'Resume file exceeds the maximum allowed size of 5 MB.',
              413,
              'FILE_TOO_LARGE'
            )
          );
        }
        return next(new AppError(`File upload error: ${err.message}`, 400, 'UPLOAD_ERROR'));
      }
      return next(err);
    }

    if (!req.file) {
      return next(new AppError('Please attach a PDF resume file.', 400, 'FILE_REQUIRED'));
    }

    if (!verifyPdfMagicBytes(req.file.buffer)) {
      return next(
        new AppError(
          'Uploaded file does not have a valid PDF signature.',
          400,
          'INVALID_PDF_SIGNATURE'
        )
      );
    }

    return next();
  });
}
