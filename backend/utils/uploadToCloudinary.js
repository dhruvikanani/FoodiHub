import cloudinary from '../config/cloudinary.js';
import fs from 'fs';

export const uploadToCloudinary = async (filePath) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return `/uploads/${filePath.split(/[/\\]/).pop()}`;
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'foodihub',
    });
    fs.unlinkSync(filePath);
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload failed:', error.message);
    return `/uploads/${filePath.split(/[/\\]/).pop()}`;
  }
};
