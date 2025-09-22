// src/services/super-admin/category.service.ts
import { query } from "../../db/index.js";
import {
  createCategoryModel,
  createSubcategoryModel,
  getSubcategorygrapModel,
  createVariantModel,
  getAllCategoriesModel,
  getAllSubcategoriesModel,
  getAllVariantsModel,
  // Import the interfaces from the model for type consistency
  Category,
  Subcategory,
  Variant,
  CategoriesListResult,
  SubcategoriesListResult,
  VariantsListResult,
  getExportCategoriesModel,
  getExportSubCategoriesModel,
  getExportVariantsModel,
  Subcategorygrap,
} from "../../models/category.model.js";
import { ApiError } from "../../utils/ApiError.js";

// --- Interfaces for Service Parameters ---

interface CreateCategoryParams {
  name: string;
  comments?: string | null;
}

interface CreateSubcategoryParams {
  name: string;
  comments?: string | null;
  category_id: string;
}

interface getSubcategorygrapParams {
  id: string;
}

interface CreateVariantParams {
  name: string;
  category_id: string;
  subcategory_id: string;
  comments?: string | null;
}

interface PaginationServiceParams {
  page?: number;
  perPage?: number;
}

// NEW: Interface for getAllVariantsService params
interface GetAllVariantsServiceParams
  extends PaginationServiceParams {
  subCategoryId?: string; // Add subCategoryId here
}

export const createCategoryService = async ({
  name,
  comments,
}: CreateCategoryParams): Promise<Category> => {
  if (!name)
    throw new ApiError(400, "Category name is required");

  const duplicateCheckQuery = `
    SELECT category_id
    FROM category
    WHERE LOWER(name) = LOWER($1)
    LIMIT 1
  `;
  const duplicate = await query(duplicateCheckQuery, [name]);

  if (duplicate.rows.length > 0) {
    throw new ApiError(400, `Category "${name}" already exists.`);
  }
  
  return await createCategoryModel(name, comments);
};

export const createSubcategoryService = async ({
  name,
  comments,
  category_id,
}: CreateSubcategoryParams): Promise<Subcategory> => {
  if (!name || !category_id)
    throw new ApiError(
      400,
      "Subcategory name and category are required",
    );

  const duplicateCheckQuery = `
    SELECT category_id
    FROM sub_category
    WHERE LOWER(name) = LOWER($1)
    LIMIT 1
  `;
  const duplicate = await query(duplicateCheckQuery, [name]);

  if (duplicate.rows.length > 0) {
    throw new ApiError(400, `Sub-Category "${name}" already exists.`);
  }
  return await createSubcategoryModel(
    name,
    comments,
    category_id,
  );
};

export const getSubcategorygrapService = async ({
  id,
}: getSubcategorygrapParams): Promise<Subcategorygrap> => {
  if (!id)
    throw new ApiError(
      400,
      "Subcategory id are required",
    );

  return await getSubcategorygrapModel(id);
};

export const createVariantService = async ({
  name,
  category_id,
  subcategory_id,
  comments,
}: CreateVariantParams): Promise<Variant> => {
  if (!name || !category_id || !subcategory_id) {
    throw new ApiError(
      400,
      "Variant name, category and subcategory are required",
    );
  }

  const duplicateCheckQuery = `
    SELECT variant_id
    FROM variant
    WHERE LOWER(name) = LOWER($1)
    LIMIT 1
  `;
  const duplicate = await query(duplicateCheckQuery, [name]);

  if (duplicate.rows.length > 0) {
    throw new ApiError(400, `Variant "${name}" already exists.`);
  }

  return await createVariantModel(
    name,
    subcategory_id,
    comments,
  );
};

export const getAllCategoriesService = async ({
  page,
  perPage,
}: PaginationServiceParams): Promise<CategoriesListResult> => {
  return await getAllCategoriesModel({ page, perPage });
};

export const getAllSubcategoriesService = async ({
  page,
  perPage,
  categoryId, // Add this parameter
}: PaginationServiceParams & {
  categoryId?: string;
}): Promise<SubcategoriesListResult> => {
  // Adjust type here
  return await getAllSubcategoriesModel({
    page,
    perPage,
    categoryId,
  });
};

export const getAllVariantsService = async ({
  page,
  perPage,
  subCategoryId,
}: GetAllVariantsServiceParams): Promise<VariantsListResult> => {
  // Pass subCategoryId to the model
  return await getAllVariantsModel({
    page,
    perPage,
    subCategoryId,
  });
};

export const getExportCategoriesService = async () => {
  return await getExportCategoriesModel();
};

export const getExportSubCategoriesService = async () => {
  return await getExportSubCategoriesModel();
};

export const getExportVariantsService = async () => {
  return await getExportVariantsModel();
};
