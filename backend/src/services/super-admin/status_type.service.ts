import { getAllStatusTypesModel, getStatusTypeByNameModel } from "../../models/status_type.model.js";

export const getAllStatusTypesService = async (): Promise<StatusType[]> => {
  return await getAllStatusTypesModel();
};

export interface StatusType {
  status_id: string; // Ensure this is string
  name: string;
}

export const getStatusTypeByNameService = async (
  name: string
): Promise<StatusType | null> => {
  const result = await getStatusTypeByNameModel(name);
  if (result) {
    return {
      status_id: String(result.status_id), // Explicitly convert to string here if DB is number
      name: result.name,
    };
  }
  return null;
};
