import multer from "multer";
import fs from "fs";
import path from "path";

const profileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(
      __dirname,
      "/../../uploads",
    );
    // Ensure 'uploads' directory exists
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

export const profileUpload = multer({
  storage: profileStorage,
});
