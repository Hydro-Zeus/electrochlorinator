import logger from "../logger";
// src/services/super-admin/dashboard.service.ts
import { endOfMonth, startOfMonth } from "date-fns";
import { ApiError } from "../../utils/ApiError.js";
import {
  getTotalCount,
  getCountSinceDate,
} from "../../models/dashboard.model.js"; // Import new model functions

interface DashboardData {
  devices: { total: number; sinceLastMonth: number };
  categories: { total: number; sinceLastMonth: number };
  facilities: { total: number; sinceLastMonth: number };
  locations: { total: number; sinceLastMonth: number };
  organizations: { total: number; sinceLastMonth: number }; // Added for completeness, if you track organizations
  // Add other entities if you want to track them on dashboard
}

export const getDashboardDataService =
  async (): Promise<DashboardData> => {
    try {
      // Calculate date ranges
      // Note: date-fns's setMonth mutates the date object.
      // Create new Date objects to avoid unexpected side effects.
      const today = new Date();
      const lastMonthStart = startOfMonth(
        new Date(
          today.getFullYear(),
          today.getMonth() - 1,
          1,
        ),
      );
      const lastMonthEnd = endOfMonth(
        new Date(
          today.getFullYear(),
          today.getMonth() - 1,
          1,
        ),
      );

      // --- Fetching data using PostgreSQL models ---

      // Devices
      const totalDevices = await getTotalCount("devices");
      const devicesSinceLastMonth = await getCountSinceDate(
        "devices",
        "created_at",
        lastMonthStart,
        lastMonthEnd,
      );

      // Categories
      const totalCategories = await getTotalCount(
        "categories",
      );
      const categoriesSinceLastMonth =
        await getCountSinceDate(
          "categories",
          "created_at",
          lastMonthStart,
          lastMonthEnd,
        );

      // Facilities
      const totalFacilities = await getTotalCount(
        "facilities",
      );
      const facilitiesSinceLastMonth =
        await getCountSinceDate(
          "facilities",
          "created_at",
          lastMonthStart,
          lastMonthEnd,
        );

      // Locations (assuming 'cities' table represents locations for now based on previous discussions,
      // if you have a separate 'locations' table, update this accordingly)
      const totalLocations = await getTotalCount("cities"); // Assuming 'cities' table
      const locationsSinceLastMonth =
        await getCountSinceDate(
          "cities",
          "created_at",
          lastMonthStart,
          lastMonthEnd,
        );

      // Organizations (added for completeness, assuming you have an organizations table)
      const totalOrganizations = await getTotalCount(
        "organizations",
      );
      const organizationsSinceLastMonth =
        await getCountSinceDate(
          "organizations",
          "created_at",
          lastMonthStart,
          lastMonthEnd,
        );

      return {
        devices: {
          total: totalDevices,
          sinceLastMonth: devicesSinceLastMonth,
        },
        categories: {
          total: totalCategories,
          sinceLastMonth: categoriesSinceLastMonth,
        },
        facilities: {
          total: totalFacilities,
          sinceLastMonth: facilitiesSinceLastMonth,
        },
        locations: {
          total: totalLocations,
          sinceLastMonth: locationsSinceLastMonth,
        },
        organizations: {
          total: totalOrganizations,
          sinceLastMonth: organizationsSinceLastMonth,
        },
      };
    } catch (error: any) {
      logger.error(
        "Error in getDashboardDataService: %o",
        error,
      ); // Use logger for errors
      throw new ApiError(
        500,
        "Error fetching dashboard data",
      );
    }
  };
