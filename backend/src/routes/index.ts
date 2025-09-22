import express from "express";

const router = express.Router();

// V1 Routes
import V1SuperAdminRoutes from "./v1/superadmin.routes";

// Mount V1
router.use("/v1/superadmin", V1SuperAdminRoutes);

export default router;
