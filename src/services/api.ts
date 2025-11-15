import { Drug, TableConfig, PaginatedResponse } from "../types";

const API_BASE_URL = "http://localhost:3001/api";

export const fetchTableConfig = async (): Promise<TableConfig> => {
  const response = await fetch(`${API_BASE_URL}/table-config`);
  if (!response.ok) {
    throw new Error("Failed to fetch table configuration");
  }
  return response.json();
};

export const fetchDrugs = async (
  company?: string,
  page: number = 1,
  limit: number = 10
): Promise<PaginatedResponse> => {
  const params = new URLSearchParams();
  if (company) {
    params.append("company", company);
  }
  params.append("page", page.toString());
  params.append("limit", limit.toString());

  const response = await fetch(`${API_BASE_URL}/drugs?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch drugs");
  }
  return response.json();
};
