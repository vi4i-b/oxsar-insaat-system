const crypto = require('crypto');
const path = require('path');
const supabase = require('../config/supabase');

const BUCKET_NAME = process.env.SUPABASE_STORAGE_BUCKET || 'daily-logs';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/webm': 'webm',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
};

let bucketReady = false;

async function ensureBucket() {
  if (bucketReady) return;

  const { data, error } = await supabase.storage.getBucket(BUCKET_NAME);
  if (data && !error) {
    bucketReady = true;
    return;
  }

  const { error: createErr } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 25 * 1024 * 1024,
  });

  if (createErr && !String(createErr.message || '').toLowerCase().includes('already exists')) {
    throw new Error(`Supabase Storage bucket yaradıla bilmədi: ${createErr.message}`);
  }

  bucketReady = true;
}

/**
 * Canlı kamera foto/video faylını Supabase Storage bucket-ə yükləyir
 */
async function uploadDailyLogMedia({ file, folder, projectId, workDate }) {
  await ensureBucket();

  const cleanMime = String(file.mimetype || 'application/octet-stream')
    .split(';')[0]
    .trim()
    .toLowerCase();

  const rawExt = path.extname(file.originalname || '').replace(/^\./, '').toLowerCase();
  const ext = MIME_TO_EXT[cleanMime] || rawExt || 'bin';
  const uniqueName = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const storagePath = `${folder}/${projectId}/${workDate}/${uniqueName}`;

  const { error: uploadErr } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, file.buffer, {
      contentType: cleanMime,
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Media faylı yüklənə bilmədi: ${uploadErr.message}`);
  }

  const { data: pubData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(storagePath);

  return {
    url: pubData.publicUrl,
    path: storagePath,
  };
}

/**
 * Əməliyyat uğursuz olarsa yüklənmiş media faylını geri silir (best-effort)
 */
async function deleteDailyLogMedia(storagePath) {
  if (!storagePath) return;
  try {
    await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
  } catch (err) {
    console.warn('Storage rollback xətası:', err.message);
  }
}

module.exports = {
  uploadDailyLogMedia,
  deleteDailyLogMedia,
};
