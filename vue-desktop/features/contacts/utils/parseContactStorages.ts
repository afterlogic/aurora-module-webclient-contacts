import type { ContactStorage } from '../types/contactsSettings'

function readPositiveInt(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null
  }

  return Math.trunc(parsed)
}

function parseStorageEntry(entry: unknown): ContactStorage | null {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const record = entry as Record<string, unknown>
  const id = typeof record.Id === 'string' ? record.Id : ''

  if (id === '') {
    return null
  }

  const storage: ContactStorage = {
    Id: id,
    DisplayName: typeof record.DisplayName === 'string' ? record.DisplayName : id,
  }

  const entityId = readPositiveInt(record.EntityId)

  if (entityId != null) {
    storage.EntityId = entityId
  }

  if (typeof record.Owner === 'string' && record.Owner !== '') {
    storage.Owner = record.Owner
  }

  if (typeof record.CTag === 'string' || typeof record.CTag === 'number') {
    storage.CTag = String(record.CTag)
  }

  if (typeof record.Display === 'boolean') {
    storage.Display = record.Display
  }

  if (typeof record.Shared === 'boolean') {
    storage.Shared = record.Shared
  }

  if (typeof record.Access === 'number' || typeof record.Access === 'string') {
    const parsedAccess = Number(record.Access)

    if (Number.isFinite(parsedAccess)) {
      storage.Access = Math.trunc(parsedAccess)
    }
  }

  if (Array.isArray(record.Shares)) {
    storage.Shares = record.Shares as ContactStorage['Shares']
  }

  return storage
}

export function parseContactStoragesResponse(result: unknown): ContactStorage[] {
  if (!Array.isArray(result)) {
    return []
  }

  return result
    .map(parseStorageEntry)
    .filter((entry): entry is ContactStorage => entry != null)
}
