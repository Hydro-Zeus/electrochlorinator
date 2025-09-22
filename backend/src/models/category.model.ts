import { query } from "../db";
import {
  getCategoriesQuery,
  getSubcategories,
  getVariants,
  insertCategoryQuery,
  insertSubCategoryQuery,
  insertVariantQuery,
  updateCategoryQuery,
  updateSubCategoryQuery,
  updateVariantQuery,
} from "../utils/queryHelper";

export interface PaginationOptions {
  page?: number;
  perPage?: number;
}

export interface PaginationResult {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
}

export interface CategoriesListResult {
  last_updated_on: Date | null;
  categories: Category[];
  pagination: PaginationResult;
}

export interface SubcategoriesListResult {
  last_updated_on: Date | null;
  subcategories: SubcategoryWithCategoryName[];
  pagination: PaginationResult;
}

export interface VariantsListResult {
  last_updated_on: Date | null;
  variants: VariantWithCategoryAndSubcategoryName[];
  pagination: PaginationResult;
}

export interface Category {
  id: string; // maps to category_id
  name: string;
  comments: string | null;
  created_at: Date;
  last_updated_at: Date;
}

export interface Subcategory {
  id: string; // maps to sub_category_id
  name: string;
  comments: string | null;
  category_id: string;
  created_at: Date;
  last_updated_at: Date;
}

export interface Subcategorygrap {
  data:{};
}

export interface SubcategoryWithCategoryName
  extends Subcategory {
  category_name: string | null;
}

export interface Variant {
  id: string; // maps to variant_id
  name: string;
  sub_category_id: string;
  comments: string | null;
  created_at: Date;
  last_updated_at: Date;
}

export interface VariantWithCategoryAndSubcategoryName
  extends Variant {
  category_name: string | null;
  subcategory_name: string | null;
}

export const createCategoryModel = async (
  name: string,
  comments: string | null = null,
): Promise<Category> => {
  const result = await query<Category>(
    insertCategoryQuery(),
    [name, comments],
  );
  return result.rows[0];
};

export const createSubcategoryModel = async (
  name: string,
  comments: string | null = null,
  category_id: string,
): Promise<Subcategory> => {
  const result = await query<Subcategory>(
    insertSubCategoryQuery(),
    [name, comments, category_id],
  );
  return result.rows[0];
};

export const createVariantModel = async (
  name: string,
  sub_category_id: string,
  comments: string | null = null,
): Promise<Variant> => {
  const result = await query<Variant>(
    insertVariantQuery(),
    [name, sub_category_id, comments],
  );
  return result.rows[0];
};

export const getAllCategoriesModel = async ({
  page = 1,
  perPage = 10,
}: PaginationOptions): Promise<CategoriesListResult & { last_updated_on: Date | null }> => {
  const offset = (page - 1) * perPage;

  const rawSQl = getCategoriesQuery();

  const countRes = await query<{ count: string }>(
    `SELECT COUNT(*) FROM (${rawSQl}) as final_query`,
  );
  const totalItems = parseInt(countRes.rows[0].count);

  const dataRes = await query<Category>(
    `${rawSQl}
     LIMIT $1 OFFSET $2`,
    [perPage, offset],
  );

  const totalPages = Math.ceil(totalItems / perPage);

  const lastUpdatedSql = `
      SELECT 
      COALESCE(o.last_updated_at, o.created_at) AS last_updated_on
      FROM organization o
      WHERE o.last_updated_at IS NOT NULL OR o.created_at IS NOT NULL
      ORDER BY COALESCE(o.last_updated_at, o.created_at) DESC NULLS LAST
      LIMIT 1;
    `;
  
    const { rows: lastUpdatedRes } = await query<{ last_updated_on: Date | null }>(
      lastUpdatedSql,
    );
    const lastUpdatedOn = lastUpdatedRes[0]?.last_updated_on ?? null;

  return {
    last_updated_on: lastUpdatedOn,
    categories: dataRes.rows,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      perPage,
    },
  };
};

export const getAllSubcategoriesModel = async ({
  page = 1,
  perPage = 10,
  categoryId, // Add this parameter
}: PaginationOptions & {
  categoryId?: string;
}): Promise<SubcategoriesListResult> => {
  const offset = (page - 1) * perPage;

  let dataQuery = getSubcategories(categoryId);

  let countQuery = `SELECT COUNT(*) FROM (${dataQuery})`;

  const queryParams: (string | number)[] = [];
  let paramIndex = 1;

  if (categoryId) {
    queryParams.push(categoryId);
    paramIndex++;
  }

  dataQuery += `
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  queryParams.push(perPage, offset);

  const countRes = await query<{ count: string }>(
    countQuery,
    categoryId ? [categoryId] : [],
  );
  const totalItems = parseInt(countRes.rows[0].count);

  const dataRes = await query<SubcategoryWithCategoryName>(
    dataQuery,
    queryParams,
  );

  const totalPages = Math.ceil(totalItems / perPage);

  const lastUpdatedSql = `
        SELECT 
        COALESCE(s.last_updated_at, s.created_at) AS last_updated_on
        FROM sub_category s
        WHERE s.last_updated_at IS NOT NULL OR s.created_at IS NOT NULL
        ORDER BY COALESCE(s.last_updated_at, s.created_at) DESC NULLS LAST
        LIMIT 1;
  `;
  
  const { rows: lastUpdatedRes } = await query<{ last_updated_on: Date | null }>(
    lastUpdatedSql,
  );
  const lastUpdatedOn = lastUpdatedRes[0]?.last_updated_on ?? null;

  return {
    last_updated_on: lastUpdatedOn,
    subcategories: dataRes.rows,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      perPage,
    },
  };
};

interface GetVariantsModelOptions
  extends PaginationOptions {
  subCategoryId?: string;
}

export const getAllVariantsModel = async ({
  page = 1,
  perPage = 10,
  subCategoryId, // NEW: Accept subCategoryId
}: GetVariantsModelOptions): Promise<VariantsListResult & { last_updated_on: Date | null }> => {
  const offset = (page - 1) * perPage;

  let dataQuery = getVariants(subCategoryId);
  let countQuery = `SELECT COUNT(*) FROM (${dataQuery})`;

  const queryParams: (string | number)[] = [
    perPage,
    offset,
  ];
  let whereClause = "";
  let paramIndex = 1; // For dynamic parameters in WHERE clause

  if (subCategoryId) {
    queryParams.unshift(subCategoryId); // Add subCategoryId to the beginning of params
    paramIndex++;
  }

  const countRes = await query<{ count: string }>(
    `${countQuery} ${whereClause}`,
    subCategoryId ? [subCategoryId] : [], // Only pass subCategoryId for count query if present
  );
  const totalItems = parseInt(countRes.rows[0].count);

  dataQuery += ` LIMIT $${paramIndex} OFFSET $${
    paramIndex + 1
  }`;

  const dataRes =
    await query<VariantWithCategoryAndSubcategoryName>(
      dataQuery,
      queryParams,
    );

  const totalPages = Math.ceil(totalItems / perPage);

  const lastUpdatedSql = `
      SELECT 
      COALESCE(v.last_updated_at, v.created_at) AS last_updated_on
      FROM variant v
      WHERE v.last_updated_at IS NOT NULL OR v.created_at IS NOT NULL
      ORDER BY COALESCE(v.last_updated_at, v.created_at) DESC NULLS LAST
      LIMIT 1;
  `;
  
  const { rows: lastUpdatedRes } = await query<{ last_updated_on: Date | null }>(
    lastUpdatedSql,
  );
  const lastUpdatedOn = lastUpdatedRes[0]?.last_updated_on ?? null;

  return {
    last_updated_on: lastUpdatedOn,
    variants: dataRes.rows,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      perPage,
    },
  };
};

export const getExportCategoriesModel = async () => {
  const { rows } = await query(getCategoriesQuery());

  return rows.length > 0 ? rows : null;
};

export const getExportSubCategoriesModel = async () => {
  const { rows } = await query(getSubcategories());

  return rows.length > 0 ? rows : null;
};

export const getExportVariantsModel = async () => {
  const { rows } = await query(getVariants());

  return rows.length > 0 ? rows : null;
};

export const updateCategoryModel = async (
  categoryId: string,
  data: any,
) => {

  const checkQuery = `
    SELECT category_id 
    FROM category 
    WHERE LOWER(name) = LOWER($1)
      AND category_id != $2
    LIMIT 1
  `;
  const existing = await query(checkQuery, [data.name, categoryId]);

  if (existing.rows.length > 0) {
    throw new Error(`Category "${data.name}" already exists.`);
  }
  
  const sqlQuery = updateCategoryQuery();

  await query(sqlQuery, [
    data.name,
    data.comments,
    categoryId,
  ]);
};

export const updateSubCategoryModel = async (
  subCategoryId: string,
  data: any,
) => {

  const checkQuery = `
    SELECT category_id 
    FROM sub_category 
    WHERE LOWER(name) = LOWER($1)
      AND sub_category_id != $2
    LIMIT 1
  `;
  const existing = await query(checkQuery, [data.name, subCategoryId]);

  if (existing.rows.length > 0) {
    throw new Error(`Sub-Category "${data.name}" already exists.`);
  }

  const sqlQuery = updateSubCategoryQuery();

  await query(sqlQuery, [
    data.name,
    data.comments,
    subCategoryId,
  ]);
};

export const updateVariantModel = async (
  variantId: string,
  data: any,
) => {

  const checkQuery = `
    SELECT variant_id 
    FROM variant 
    WHERE LOWER(name) = LOWER($1)
      AND variant_id != $2
    LIMIT 1
  `;
  const existing = await query(checkQuery, [data.name, variantId]);

  if (existing.rows.length > 0) {
    throw new Error(`Variant "${data.name}" already exists.`);
  }

  const sqlQuery = updateVariantQuery();

  await query(sqlQuery, [
    data.name,
    data.comments,
    variantId,
  ]);
};

export const getSubcategorygrapModel = async (
  id: string
): Promise<Subcategorygrap> => {
  const sql = `
    SELECT 
    v.name AS name,
    COUNT(d.device_id) AS device_count
    FROM sub_category sc
    JOIN variant v 
        ON sc.sub_category_id = v.sub_category_id
    LEFT JOIN device d 
        ON v.variant_id = d.variant_id
    WHERE sc.sub_category_id = $1
    GROUP BY v.variant_id, v.name
    ORDER BY v.name;
  `;

  const { rows } = await query(sql, [id]);

  const formatted = rows.map((row) => ({
    label: row.name,
    value: parseInt(row.device_count, 10),
  }));

  return { data: formatted };
};
