import type { ContactStorage } from '../types/contactsSettings'

export interface ManageableAddressBook {
  Id: string
  EntityId: number
  DisplayName: string
  Display?: boolean
  Owner?: string
}

function readPositiveInt(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null
  }

  return Math.trunc(parsed)
}

function parseManageableAddressBook(entry: unknown): ManageableAddressBook | null {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const record = entry as Record<string, unknown>
  const id = typeof record.Id === 'string' ? record.Id : ''
  const entityId = readPositiveInt(record.EntityId)
  const displayName = typeof record.DisplayName === 'string' ? record.DisplayName : ''

  if (id === '' || entityId == null || displayName === '') {
    return null
  }

  return {
    Id: id,
    EntityId: entityId,
    DisplayName: displayName,
    Display: typeof record.Display === 'boolean' ? record.Display : undefined,
    Owner: typeof record.Owner === 'string' ? record.Owner : undefined,
  }
}

export function parseManageableAddressBooks(result: unknown): ManageableAddressBook[] {
  if (!Array.isArray(result)) {
    return []
  }

  return result
    .map(parseManageableAddressBook)
    .filter((entry): entry is ManageableAddressBook => entry != null)
}

export function filterUserManageableAddressBooks(
  addressBooks: ManageableAddressBook[],
  userPublicId: string,
): ManageableAddressBook[] {
  return addressBooks.filter((addressBook) => {
    if (!addressBook.Display) {
      return false
    }

    if (addressBook.Id === 'personal') {
      return false
    }

    if (userPublicId === '') {
      return true
    }

    return addressBook.Owner === userPublicId
  })
}

export function mapContactStoragesToManageableAddressBooks(
  storages: Array<Pick<ContactStorage, 'Id' | 'EntityId' | 'DisplayName' | 'Display' | 'Owner'>>,
): ManageableAddressBook[] {
  return storages
    .map((storage): ManageableAddressBook | null => {
      if (storage.EntityId == null || storage.EntityId <= 0) {
        return null
      }

      return {
        Id: storage.Id,
        EntityId: storage.EntityId,
        DisplayName: storage.DisplayName,
        Display: storage.Display,
        Owner: storage.Owner,
      }
    })
    .filter((entry): entry is ManageableAddressBook => entry != null)
}
