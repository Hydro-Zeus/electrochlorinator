import "express";
export {};

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

declare module "express-serve-static-core" {
  interface Response {
    successData?: any;
  }
}
