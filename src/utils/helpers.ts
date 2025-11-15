export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

export const formatDrugName = (
  genericName: string,
  brandName: string
): string => {
  return `${genericName} (${brandName})`;
};

export const getUniqueCompanies = (drugs: any[]): string[] => {
  const companies = drugs.map((drug) => drug.company);
  return Array.from(new Set(companies)).sort();
};
