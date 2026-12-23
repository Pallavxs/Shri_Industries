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

const isValidImageBuffer = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true;
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
};

const uploadImageFile = async (file, folder = 'shri-industries', options = {}) => {
  if (!file || !file.buffer) return null;

  if (isCloudinaryConfigured()) {
    return uploadBufferToCloudinary(file.buffer, folder, options);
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
  isValidImageBuffer,
  UPLOADS_DIR,
};
