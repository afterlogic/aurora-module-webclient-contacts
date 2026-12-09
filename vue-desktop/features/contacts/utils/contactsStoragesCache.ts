import type { QueryClient } from '@tanstack/vue-query'

import { CONTACTS_STORAGES_QUERY_KEY } from '../queries/getStorages.query'

type ContactStorageApiEntry = Record<string, unknown>

function readEntityId(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null
  }

  return Math.trunc(parsed)
}

function cloneStoragesArray(data: unknown): ContactStorageApiEntry[] | null {
  if (!Array.isArray(data)) {
    return null
  }

  return data
    .map((entry) => (entry && typeof entry === 'object' ? { ...(entry as ContactStorageApiEntry) } : null))
    .filter((entry): entry is ContactStorageApiEntry => entry != null)
}

export function snapshotContactStoragesQuery(queryClient: QueryClient): unknown {
  return queryClient.getQueryData(CONTACTS_STORAGES_QUERY_KEY)
}

export function restoreContactStoragesQuery(queryClient: QueryClient, snapshot: unknown): void {
  queryClient.setQueryData(CONTACTS_STORAGES_QUERY_KEY, snapshot)
}

export function updateAddressBookInContactStoragesQuery(
  queryClient: QueryClient,
  entityId: number,
  displayName: string,
): void {
  queryClient.setQueryData(CONTACTS_STORAGES_QUERY_KEY, (current) => {
    const storages = cloneStoragesArray(current)

    if (!storages) {
      return current
    }

    return storages.map((entry) => {
      if (readEntityId(entry.EntityId) === entityId) {
        return { ...entry, DisplayName: displayName }
      }

      return entry
    })
  })
}

export function addAddressBookToContactStoragesQuery(
  queryClient: QueryClient,
  entry: ContactStorageApiEntry,
): void {
  queryClient.setQueryData(CONTACTS_STORAGES_QUERY_KEY, (current) => {
    const storages = cloneStoragesArray(current) ?? []

    return [...storages, entry]
  })
}

export function replaceAddressBookInContactStoragesQuery(
  queryClient: QueryClient,
  addressBookId: string,
  entry: ContactStorageApiEntry,
): void {
  queryClient.setQueryData(CONTACTS_STORAGES_QUERY_KEY, (current) => {
    const storages = cloneStoragesArray(current)

    if (!storages) {
      return current
    }

    return storages.map((item) => (item.Id === addressBookId ? entry : item))
  })
}

export function removeAddressBookFromContactStoragesQuery(
  queryClient: QueryClient,
  entityId: number,
): void {
  queryClient.setQueryData(CONTACTS_STORAGES_QUERY_KEY, (current) => {
    const storages = cloneStoragesArray(current)

    if (!storages) {
      return current
    }

    return storages.filter((entry) => readEntityId(entry.EntityId) !== entityId)
  })
}
