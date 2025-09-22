import config from "../../config";
import express, {
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from "express";
import { validateRequest } from "../../middlewares/validateRequest";
import { userLoginSchema } from "../../validations/auth.validator";
import { login } from "../../controllers/v1/auth.controller";
import {
  authenticate,
  authorize,
  isAuthenticated,
} from "../../middlewares/authMiddleware";
import {
  createFacility,
  updateFacility,
  createRegion,
  createCategory,
  getDeviceFormData,
  createDevice,
  updateDevice,
  getAllDevices,
  getDeviceById,
  getFacilities,
  getRegions,
  getCategories,
  getDashboardData,
  createCity,
  getCities,
  getSubcategories,
  createSubcategory,
  getSubcategoryGrap,
  getVariants,
  createVariant,
  createOrganization,
  updateOrganization,
  getOrganizations,
  registerDevice,
  getDeviceInfo,
  getLatestDeviceData,
  getDeviceLastTenData,
  registerBulkDevices,
  getOrganizationTypes,
  getStatusTypes,
  getOrganizationRegionCity,
  getFacilitiesByCity,
  exportDeviceDetails,
  getCityDetails,
  getCityOrganizations,
  getCityFacilitiesByCityId,
  getCityDevicesByCityId,
  getRegionDetailsById,
  getRegionOrganizationsByRegionId,
  getRegionCitiesByRegionId,
  getRegionFacilitiesByRegionId,
  getRegionDevicesByRegionId,
  getEntityStats,
  getOrganizationDetails,
  getOrganizationDevices,
  getFacilityDetails,
  getFacilityDevices,
  exportOrganizationDevices,
  exportFacilities,
  exportOrganizations,
  importOrgs,
  importFacilities,
  getOrganizationFacility,
  exportRegions,
  getRegionOrganizationByRegionId,
  exportRegionOrganization,
  exportRegionCity,
  exportRegionFacility,
  exportRegionDevice,
  exportOrganizationFacility,
  getParamCurrentValue,
  getLastTenDeviceParamStats,
  getParamStats,
  exportCityOrganization,
  exportCityFacility,
  exportCityDevice,
  exportFacilityDevice,
  exportLastTenParamStats,
  getUserRoles,
  getUsers,
  getUserDevices,
  getDeviceModes,
  getDeviceProtocols,
  getUserDetails,
  exportUsers,
  exportUserDevices,
  getDeviceGraphData,
  getDeviceCountPerMonthDevices,
  registerSingleUser,
  setPassword,
  updateUser,
  updateUserPermissions,
  getUserPermissions,
  getPermissions,
  updateUserDevices,
  inviteUsers,
  registerInvitedUsers,
  exportCities,
  exportDevices,
  verifyOTP,
  uploadProfilePicture,
  exportCategories,
  exportSubCategories,
  exportVariants,
  updateRegion,
  updateCategory,
  updateSubCategory,
  updateVariant,
  updateCity,
  exportHydroDashboard,
  statusupdate,
  getdashboardmaps,
} from "../../controllers/v1/superadmin.controller";
import { upload } from "../../middlewares/multerHandler";
import { getRawDataController } from "../../controllers/v1/rawData.controller";
import { profileUpload } from "../../middlewares/profilePictureMulterHandler";
import {
  getAllECDevices,
  getECDeviceGraphData,
  getECDeviceInfo,
  getECDeviceLastTenData,
  getLatestECDeviceData,
} from "../../electrochlorinator/controllers/ec.controllers";

const router = express.Router();

function asyncHandler(
  fn: (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => Promise<void>,
) {
  return (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => Promise.resolve(fn(req, res, next)).catch(next);
}

router.post(
  "/login",
  validateRequest(userLoginSchema),
  login,
);

router.post("/verify-otp", verifyOTP);

router.get(
  "/me",
  asyncHandler(isAuthenticated),
  (req, res) => {
    res.status(200).json(req.user);
  },
);

router.post("/logout", (req: any, res: any) => {
  const isProduction = config.environment === "production";

  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

router.post(
  "/create-region",
  authenticate,
  // authorize(["super_admin"]),
  createRegion,
);

router.post(
  "/create-facility",
  authenticate,
  // authorize(["super_admin"]),
  createFacility,
);

router.post(
  "/update-facility/:id",
  authenticate,
  // authorize(["super_admin"]),
  updateFacility,
);

router.post(
  "/create-organization",
  authenticate,
  // authorize(["super_admin"]),
  createOrganization,
);

router.post(
  "/update-organization/:id",
  authenticate,
  // authorize(["super_admin"]),
  updateOrganization,
);

router.post(
  "/create-city",
  authenticate,
  // authorize(["super_admin"]),
  createCity,
);

router.post(
  "/create-category",
  authenticate,
  // authorize(["super_admin"]),
  createCategory,
);

router.post(
  "/create-subcategory",
  authenticate,
  // authorize(["super_admin"]),
  createSubcategory,
);

router.get(
  "/get-subcategory-grap/:id",
  authenticate,
  // authorize(["super_admin"]),
  getSubcategoryGrap,
);

router.post(
  "/create-variant",
  authenticate,
  // authorize(["super_admin"]),
  createVariant,
);

router.post(
  "/register-device",
  authenticate,
  // authorize(["super_admin"]),
  registerDevice,
);

router.post(
  "/register-bulk-devices",
  authenticate,
  // authorize(["super_admin"]),
  upload.single("file"),
  registerBulkDevices,
);

router.get(
  "/get-device-form-data",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceFormData,
);

router.post(
  "/create-device",
  authenticate,
  // authorize(["super_admin"]),
  createDevice,
);

router.post(
  "/update-device/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  updateDevice,
);

router.get(
  "/get-devices",
  authenticate,
  // authorize(["super_admin"]),
  getAllDevices,
);

router.get(
  "/get-device/:deviceId",
  authenticate,
  authorize(["super_admin"]),
  getDeviceById,
);

router.get(
  "/get-facilities",
  authenticate,
  // authorize(["super_admin"]),
  getFacilities,
);

router.get(
  "/export-facilities",
  authenticate,
  // authorize(["super_admin"]),
  exportFacilities,
);

router.get(
  "/get-facility-detail/:facilityId",
  authenticate,
  // authorize(["super_admin"]),
  getFacilityDetails,
);

router.get(
  "/get-facility-devices/:facilityId",
  authenticate,
  // authorize(["super_admin"]),
  getFacilityDevices,
);

router.get(
  "/get-facilities-by-city/:cityId",
  authenticate,
  getFacilitiesByCity,
);

router.get(
  "/get-organizations",
  authenticate,
  // authorize(["super_admin"]),
  getOrganizations,
);

router.get(
  "/export-organizations",
  authenticate,
  // authorize(["super_admin"]),
  exportOrganizations,
);

router.get(
  "/get-organization-detail/:organizationId",
  authenticate,
  // authorize(["super_admin"]),
  getOrganizationDetails,
);

router.get(
  "/get-organization-devices/:organizationId",
  authenticate,
  // authorize(["super_admin"]),
  getOrganizationDevices,
);

router.get(
  "/export-organization-devices/:organizationId",
  authenticate,
  // authorize(["super_admin"]),
  exportOrganizationDevices,
);

router.get(
  "/get-organization-region-city/:organizationId",
  authenticate,
  getOrganizationRegionCity,
);

router.get(
  "/get-cities",
  authenticate,
  // authorize(["super_admin"]),
  getCities,
);

router.get(
  "/get-regiones",
  authenticate,
  // authorize(["super_admin"]),
  getRegions,
);

router.get(
  "/get-categories",
  authenticate,
  // authorize(["super_admin"]),
  getCategories,
);

router.get(
  "/get-subcategories",
  authenticate,
  // authorize(["super_admin"]),
  getSubcategories,
);

router.get(
  "/get-variants",
  authenticate,
  // authorize(["super_admin"]),
  getVariants,
);

router.get(
  "/dashboard-data",
  authenticate,
  authorize(["super_admin"]),
  getDashboardData,
);

router.get(
  "/device-info/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceInfo,
);

router.get(
  "/device-data/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getLatestDeviceData,
);

router.get(
  "/device-last-10-data/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceLastTenData,
);

router.get(
  "/organization-types",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getOrganizationTypes,
);

router.get(
  "/status-types",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getStatusTypes,
);

router.get(
  "/export-device-details/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  exportDeviceDetails,
);

router.get(
  "/get-row-data",
  getRawDataController as RequestHandler,
);

router.get(
  "/get-city-details/:cityId",
  authenticate,
  // authorize(["super_admin"]),
  getCityDetails,
);

router.get(
  "/get-city-organizations/:cityId",
  authenticate,
  // authorize(["super_admin"]),
  getCityOrganizations,
);

router.get(
  "/get-city-facilities/:cityId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getCityFacilitiesByCityId,
);

router.get(
  "/get-city-devices/:cityId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getCityDevicesByCityId,
);

router.get(
  "/get-region-details/:regionId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getRegionDetailsById,
);

router.get(
  "/get-region-oranizations/:regionId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getRegionOrganizationsByRegionId,
);

router.get(
  "/get-region-cities/:regionId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getRegionCitiesByRegionId,
);

router.get(
  "/get-region-facilities/:regionId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getRegionFacilitiesByRegionId,
);

router.get(
  "/get-region-devices/:regionId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getRegionDevicesByRegionId,
);

router.get(
  "/get-region-organization/:regionId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getRegionOrganizationByRegionId,
);

router.get(
  "/get-entity-stats",
  authenticate,
  // authorize(["super_admin"]),
  getEntityStats,
);

router.post(
  "/import-orgs",
  authenticate,
  // authorize(["super_admin"]),
  upload.single("file"),
  importOrgs,
);

router.post(
  "/import-facilities",
  authenticate,
  // authorize(["super_admin"]),
  upload.single("file"),
  importFacilities,
);

router.get(
  "/get-organization-facilities/:orgId",
  authenticate,
  // authorize(["super_admin", "user"]), // Adjust authorization as needed
  getOrganizationFacility,
);

router.get(
  "/export-regions",
  authenticate,
  // authorize(["super_admin"]),
  exportRegions,
);

router.get(
  "/export-region-organization/:regionId",
  authenticate,
  // authorize(["super_admin"]),
  exportRegionOrganization,
);

router.get(
  "/export-region-cities/:regionId",
  authenticate,
  // authorize(["super_admin"]),
  exportRegionCity,
);

router.get(
  "/export-region-faclities/:regionId",
  authenticate,
  // authorize(["super_admin"]),
  exportRegionFacility,
);

router.get(
  "/export-region-devices/:regionId",
  authenticate,
  // authorize(["super_admin"]),
  exportRegionDevice,
);

router.get(
  "/export-organization-facilities/:orgId",
  authenticate,
  // authorize(["super_admin"]),
  exportOrganizationFacility,
);

router.get(
  "/get-param-current-value/:deviceId/:paramType",
  authenticate,
  // authorize(["super_admin"]),
  getParamCurrentValue,
);

router.get(
  "/get-param-stats/:deviceId/:paramType",
  authenticate,
  // authorize(["super_admin"]),
  getParamStats,
);

router.get(
  "/get-last-ten-param-stats/:deviceId/:paramType",
  authenticate,
  // authorize(["super_admin"]),
  getLastTenDeviceParamStats,
);

router.get(
  "/export-city-organizations/:cityId",
  authenticate,
  // authorize(["super_admin"]),
  exportCityOrganization,
);

router.get(
  "/export-city-facilities/:cityId",
  authenticate,
  // authorize(["super_admin"]),
  exportCityFacility,
);

router.get(
  "/export-city-devices/:cityId",
  authenticate,
  // authorize(["super_admin"]),
  exportCityDevice,
);

router.get(
  "/export-facility-devices/:facilityId",
  authenticate,
  // authorize(["super_admin"]),
  exportFacilityDevice,
);

router.get(
  "/export-last-ten-param-stats/:deviceId/:paramType",
  authenticate,
  // authorize(["super_admin"]),
  exportLastTenParamStats,
);

router.get(
  "/get-user-roles",
  authenticate,
  // authorize(["super_admin"]),
  getUserRoles,
);

router.get(
  "/get-users",
  authenticate,
  // authorize(["super_admin"]),
  getUsers,
);

router.get(
  "/export-users",
  authenticate,
  // authorize(["super_admin"]),
  exportUsers,
);

router.get(
  "/get-user-devices/:userId",
  authenticate,
  // authorize(["super_admin"]),
  getUserDevices,
);

router.get(
  "/export-user-devices/:userId",
  authenticate,
  // authorize(["super_admin"]),
  exportUserDevices,
);

router.get(
  "/get-device-modes",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceModes,
);

router.get(
  "/get-device-protocols",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceProtocols,
);

router.get(
  "/get-user-details/:userId",
  authenticate,
  // authorize(["super_admin"]),
  getUserDetails,
);

router.get(
  "/get-device-graph-data/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceGraphData,
);

router.get(
  "/get-device-count-per-month/:year/:variantId",
  authenticate,
  // authorize(["super_admin"]),
  getDeviceCountPerMonthDevices,
);

router.post(
  "/register-single-user",
  authenticate,
  // authorize(["super_admin"]),
  registerSingleUser,
);

router.post(
  "/set-password",
  authenticate,
  // authorize(["super_admin"]),
  setPassword,
);

router.post(
  "/update-user/:userId",
  authenticate,
  // authorize(["super_admin"]),
  updateUser,
);

router.post(
  "/update-user-permissions/:userId",
  authenticate,
  // authorize(["super_admin"]),
  updateUserPermissions,
);

router.get(
  "/get-user-permissions/:userId",
  authenticate,
  // authorize(["super_admin"]),
  getUserPermissions,
);

router.get(
  "/get-permissions",
  authenticate,
  // authorize(["super_admin"]),
  getPermissions,
);

router.post(
  "/update-user-devices/:userId",
  authenticate,
  // authorize(["super_admin"]),
  updateUserDevices,
);

router.post(
  "/invite-users",
  authenticate,
  // authorize(["super_admin"]),
  inviteUsers,
);

router.post(
  "/register-invited-user",
  authenticate,
  // authorize(["super_admin"]),
  registerInvitedUsers,
);

router.get(
  "/export-cities",
  authenticate,
  // authorize(["super_admin"]),
  exportCities,
);

router.get(
  "/export-devices",
  authenticate,
  // authorize(["super_admin"]),
  exportDevices,
);

router.post(
  "/upload-profile-picture/:userId",
  authenticate,
  profileUpload.single("file"),
  uploadProfilePicture,
);

router.get(
  "/export-categories",
  authenticate,
  exportCategories,
);

router.get(
  "/export-subcategories",
  authenticate,
  exportSubCategories,
);

router.get(
  "/export-variants",
  authenticate,
  exportVariants,
);

router.post(
  "/update-region/:regionId",
  authenticate,
  updateRegion,
);

router.post(
  "/update-category/:categoryId",
  authenticate,
  updateCategory,
);

router.post(
  "/update-subcategory/:subCategoryId",
  authenticate,
  updateSubCategory,
);

router.post(
  "/update-variant/:variantId",
  authenticate,
  updateVariant,
);

router.post(
  "/update-city/:cityId",
  authenticate,
  updateCity,
);

router.get(
  "/export-hydro-dashboard",
  authenticate,
  // authorize(["super_admin"]),
  exportHydroDashboard,
);

router.get(
  "/status-update",
  authenticate,
  // authorize(["super_admin"]),
  statusupdate,
);

router.get(
  "/dashboard-maps",
  authenticate,
  // authorize(["super_admin"]),
  getdashboardmaps,
);

// Temporary Electrochlorinator API

router.get(
  "/get-ecdevices",
  authenticate,
  // authorize(["super_admin"]),
  getAllECDevices,
);

router.get(
  "/ecdevice-info/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getECDeviceInfo,
);

router.get(
  "/ecdevice-data/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getLatestECDeviceData,
);

router.get(
  "/get-ecdevice-graph-data/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getECDeviceGraphData,
);

router.get(
  "/ecdevice-last-10-data/:deviceId",
  authenticate,
  // authorize(["super_admin"]),
  getECDeviceLastTenData,
);

export default router;
