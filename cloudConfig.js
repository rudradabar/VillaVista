const fs = require("fs");
const path = require("path");
const multer = require("multer");

const hasCloudinaryCredentials = Boolean(
  process.env.CLOUD_NAME && process.env.CLOUD_API_KEY && (process.env.CLOUD_API_SECRET || process.env.CLOUD_API_SECRTE)
);

let storage;
let cloudinary = null;

if (hasCloudinaryCredentials) {
  const cloudinarySdk = require("cloudinary");
  cloudinary = cloudinarySdk.v2;
  const CloudinaryStorage = require("multer-storage-cloudinary");
  cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET || process.env.CLOUD_API_SECRTE,
  });
  storage = new CloudinaryStorage({
    cloudinary: cloudinarySdk,
    params: { folder: "villavista", allowed_formats: ["jpg", "jpeg", "png", "webp"] },
  });
} else {
  const uploadDir = path.join(__dirname, "public", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  storage = multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, callback) => {
      const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, "");
      callback(null, `${Date.now()}-${require("crypto").randomUUID()}${ext}`);
    },
  });
}

module.exports = { cloudinary, storage, hasCloudinaryCredentials };
