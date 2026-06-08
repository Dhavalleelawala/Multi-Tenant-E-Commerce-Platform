

import cloudinary from 'cloudinary';
import streamifier from 'streamifier';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadProfileImage = async (file, userId) => {
  if (!file || !file.buffer) throw new Error('No file provided');

  const result = await new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `users/${userId}/profile`,
        transformation: [
          { width: 500, height: 500, crop: 'limit', quality: 'auto' },
          { fetch_format: 'auto' }
        ],
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
        max_bytes: 5 * 1024 * 1024,
        public_id: `profile_${Date.now()}`
      },
      (error, result) => error ? reject(error) : resolve(result)
    );
    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });

  const thumbnail = cloudinary.url(result.public_id, {
    width: 150, height: 150, crop: 'thumb', gravity: 'face',
    quality: 'auto', fetch_format: 'auto'
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    thumbnail,
    uploadedAt: new Date(),
    format: result.format,
    size: result.bytes
  };
};

const deleteProfileImage = async (publicId) => {
  if (!publicId) return false;
  const result = await cloudinary.uploader.destroy(publicId);
  return result.result === 'ok';
};

const updateProfileImage = async (file, userId, oldPublicId) => {
  if (oldPublicId) await deleteProfileImage(oldPublicId);
  return await uploadProfileImage(file, userId);
};

export { uploadProfileImage, deleteProfileImage, updateProfileImage };