// src/services/organization_type.service.ts
import { getAllOrganizationTypesModel, getOrganizationTypeByNameModel, OrganizationType } from "../../models/organization_type.model.js";

export const getAllOrganizationTypesService = async (): Promise<OrganizationType[]> => {
  return await getAllOrganizationTypesModel();
};

export const getOrganizationTypeByNameService = async (name: string): Promise<OrganizationType | undefined> => {
  return await getOrganizationTypeByNameModel(name);
};