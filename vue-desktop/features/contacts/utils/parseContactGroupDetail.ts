import type { ContactGroupDetail } from '../types/contactGroupDetail'

function readString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readIsOrganization(value: unknown): boolean {
  return value === true || value === 1 || value === '1'
}

export function parseContactGroupDetailResponse(result: unknown): ContactGroupDetail {
  if (!result || typeof result !== 'object') {
    throw new Error('Invalid group response')
  }

  const record = result as Record<string, unknown>

  return {
    UUID: readString(record.UUID),
    Name: readString(record.Name),
    IsOrganization: readIsOrganization(record.IsOrganization),
    Email: readString(record.Email),
    Company: readString(record.Company),
    Country: readString(record.Country),
    State: readString(record.State),
    City: readString(record.City),
    Street: readString(record.Street),
    Zip: readString(record.Zip),
    Phone: readString(record.Phone),
    Fax: readString(record.Fax),
    Web: readString(record.Web),
  }
}
