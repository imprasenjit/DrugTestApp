export interface Drug {
  id: number;
  code: string;
  genericName: string;
  brandName: string;
  company: string;
  launchDate: string;
}

export interface TableColumn {
  id: string;
  label: string;
  minWidth: number;
}

export interface TableConfig {
  columns: TableColumn[];
}

export interface PaginatedResponse {
  data: Drug[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
