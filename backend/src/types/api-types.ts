export interface CitiesListResult {
  cities: any[]; // Or your actual CityWithRegionName[]
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
    perPage: number;
  };
}