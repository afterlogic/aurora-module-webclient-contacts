import type { ContactGroupListItem } from '../types/contactGroup'

function parseGroupEntry(entry: unknown): ContactGroupListItem | null {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const record = entry as Record<string, unknown>

  const uuid = typeof record.UUID === 'string' ? record.UUID : ''

  if (uuid === '') {
    return null
  }

  const name =
    typeof record.FullName === 'string'
      ? record.FullName
      : typeof record.Name === 'string'
        ? record.Name
        : ''

  const isOrganization =
    record.IsOrganization === true || record.IsOrganization === 1 || record.IsOrganization === '1'

  return {
    UUID: uuid,
    Name: name,
    IsOrganization: isOrganization,
  }
}

export function parseContactGroups(result: unknown): ContactGroupListItem[] {
  if (!Array.isArray(result)) {
    return []
  }

  return result
    .map(parseGroupEntry)
    .filter((entry): entry is ContactGroupListItem => entry != null)
}
