const multer = require('multer');

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const baseMime = String(file.mimetype || '')
    .split(';')[0]
    .trim()
    .toLowerCase();

  if (baseMime.startsWith('image/') || baseMime.startsWith('video/')) {
    return cb(null, true);
  }

  const err = new Error('Yalnız canlı kamera fotosu və ya videosu yüklənə bilər.');
  err.code = 'INVALID_MEDIA_TYPE';
  return cb(err);
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter,
});

const singleMediaUpload = upload.single('media');

/**
 * Multer xətalarını standart JSON formatında qaytaran wrapper middleware
 */
const uploadDailyMedia = (req, res, next) => {
  singleMediaUpload(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Yüklənən media faylı 25 MB limitindən böyük ola bilməz.',
        error_code: 'FILE_TOO_LARGE',
        details: null,
      });
    }

    if (err.code === 'INVALID_MEDIA_TYPE') {
      return res.status(400).json({
        success: false,
        message: err.message,
        error_code: 'INVALID_MEDIA_TYPE',
        details: null,
      });
    }

    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Fayl sahəsinin adı mütləq "media" olmalıdır.',
        error_code: 'INVALID_UPLOAD_FIELD',
        details: null,
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message || 'Media faylı yüklənərkən xəta baş verdi.',
      error_code: 'MEDIA_UPLOAD_ERROR',
      details: null,
    });
  });
};

module.exports = {
  uploadDailyMedia,
};
