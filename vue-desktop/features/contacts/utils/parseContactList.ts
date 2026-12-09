import type { ContactListItem, ContactsListResult } from '../types/contactListItem'

function readString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readBool(value: unknown): boolean {
  return value === true
}

function parseContactListItem(entry: unknown): ContactListItem | null {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const record = entry as Record<string, unknown>
  const uuid = readString(record.UUID)

  if (uuid === '') {
    return null
  }

  const storage = readString(record.Storage)
  const name = readString(record.FullName) || readString(record.Name)
  const email = readString(record.ViewEmail)

  return {
    UUID: uuid,
    Name: name,
    Email: email,
    Storage: storage,
    IsTeam: readBool(record.IsTeam),
    IsSharedToAll: storage === 'shared',
    ItsMe: readBool(record.ItsMe),
    HasPgpPublicKey: readBool(record.HasPgpPublicKey),
    IsGroup: readBool(record.IsGroup),
    ReadOnly: readBool(record.ReadOnly),
  }
}

export function parseContactsListResponse(result: unknown): ContactsListResult {
  if (!result || typeof result !== 'object') {
    return {
      contactCount: 0,
      list: [],
    }
  }

  const record = result as Record<string, unknown>
  const rawCount = record.ContactCount
  const contactCount =
    typeof rawCount === 'number' && Number.isFinite(rawCount)
      ? Math.max(0, Math.trunc(rawCount))
      : 0

  const list = Array.isArray(record.List)
    ? record.List.map(parseContactListItem).filter((entry): entry is ContactListItem => entry != null)
    : []

  return {
    contactCount,
    list,
  }
}
