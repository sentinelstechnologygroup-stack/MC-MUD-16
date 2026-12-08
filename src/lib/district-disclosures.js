export const DISTRICT_DIRECTORY_URL = 'https://districtdirectory.org/montgomery-county/montgomery-county-municipal-utility-district-no-16/';
export const TCEQ_DISTRICTS_URL = 'https://www.tceq.texas.gov/waterdistricts';
export const TCEQ_PETITION_URL = 'https://www.tceq.texas.gov/downloads/water-districts/forms/form-20863.pdf';
export const STATE_DISTRICT_DATABASE_URL = 'https://spdpid.comptroller.texas.gov/';

export function budgetChange(current, previous) {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;
  const dollars = current - previous;
  return { dollars, percent: previous === 0 ? null : dollars / previous * 100 };
}

export const formatDollars = value => Number.isFinite(value)
  ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
  : 'Not provided in source';
