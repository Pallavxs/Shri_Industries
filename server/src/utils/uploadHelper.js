const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '../../uploads');

const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const uploadImageFile = async (file, folder = 'shri-industries') => {
  if (!file || !file.buffer) return null;

  if (isCloudinaryConfigured()) {
    return uploadBufferToCloudinary(file.buffer, folder);
  }

  ensureUploadsDir();
  const ext = path.extname(file.originalname || '.png').toLowerCase() || '.png';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const filepath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(filepath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: `local:${filename}`,
  };
};

const deleteImageFile = async (publicId) => {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const filename = publicId.replace('local:', '');
    const filepath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filepath)) {
      await fs.promises.unlink(filepath).catch(() => {});
    }
    return;
  }

  await deleteFromCloudinary(publicId);
};

module.exports = {
  uploadImageFile,
  deleteImageFile,
  UPLOADS_DIR,
};
