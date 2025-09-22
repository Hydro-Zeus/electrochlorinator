import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import path from "path";

const storage = multer.memoryStorage();

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  const ext = path.extname(file.originalname).toLowerCase();

  const allowed = ext === ".xlsx" || ext === ".xls";
  if (!allowed) {
    return cb(new Error("Only .xlsx / .xls files are allowed!"));
  }

  cb(null, true);
};

export const upload = multer({ storage, fileFilter });
