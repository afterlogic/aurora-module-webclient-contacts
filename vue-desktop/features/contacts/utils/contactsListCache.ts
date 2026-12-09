import type { QueryClient } from '@tanstack/vue-query'

import type { ContactsListResult } from '../types/contactListItem'
import { parseContactsListResponse } from './parseContactList'

interface ContactsListQuerySnapshot {
  queryKey: readonly unknown[]
  data: unknown
}

function readContactUuid(entry: unknown): string {
  if (!entry || typeof entry !== 'object') {
    return ''
  }

  const uuid = (entry as Record<string, unknown>).UUID

  return typeof uuid === 'string' ? uuid : ''
}

function removeContactsFromRawListData(
  current: Record<string, unknown>,
  uuidSet: Set<string>,
): Record<string, unknown> | null {
  if (!Array.isArray(current.List)) {
    return null
  }

  const nextList = current.List.filter((entry) => !uuidSet.has(readContactUuid(entry)))
  const removedCount = current.List.length - nextList.length

  if (removedCount === 0) {
    return null
  }

  const rawCount = current.ContactCount
  const contactCount =
    typeof rawCount === 'number' && Number.isFinite(rawCount)
      ? Math.max(0, Math.trunc(rawCount) - removedCount)
      : nextList.length

  return {
    ...current,
    ContactCount: contactCount,
    List: nextList,
  }
}

function removeContactsFromParsedListData(
  current: ContactsListResult,
  uuidSet: Set<string>,
): ContactsListResult | null {
  const nextList = current.list.filter((contact) => !uuidSet.has(contact.UUID))
  const removedCount = current.list.length - nextList.length

  if (removedCount === 0) {
    return null
  }

  return {
    contactCount: Math.max(0, current.contactCount - removedCount),
    list: nextList,
  }
}

export function snapshotContactsListQueries(
  queryClient: QueryClient,
): ContactsListQuerySnapshot[] {
  return queryClient
    .getQueryCache()
    .findAll({ queryKey: ['Contacts', 'GetContacts'] })
    .map((query) => ({
      queryKey: query.queryKey,
      data: query.state.data,
    }))
}

export function restoreContactsListQueries(
  queryClient: QueryClient,
  snapshots: ContactsListQuerySnapshot[],
): void {
  for (const snapshot of snapshots) {
    queryClient.setQueryData(snapshot.queryKey, snapshot.data)
  }
}

export function removeContactsFromContactsListQueries(
  queryClient: QueryClient,
  uuids: string[],
  storage?: string,
): void {
  if (uuids.length === 0) {
    return
  }

  const uuidSet = new Set(uuids)

  for (const query of queryClient.getQueryCache().findAll({ queryKey: ['Contacts', 'GetContacts'] })) {
    const params = query.queryKey[2]

    if (
      storage != null &&
      storage !== '' &&
      storage !== 'all' &&
      params &&
      typeof params === 'object' &&
      'Storage' in params &&
      params.Storage !== storage
    ) {
      continue
    }

    queryClient.setQueryData(query.queryKey, (current: unknown) => {
      if (!current || typeof current !== 'object') {
        return current
      }

      const record = current as Record<string, unknown>
      const rawNext = removeContactsFromRawListData(record, uuidSet)

      if (rawNext != null) {
        return rawNext
      }

      const parsedNext = removeContactsFromParsedListData(
        parseContactsListResponse(current),
        uuidSet,
      )

      return parsedNext ?? current
    })
  }
}

export function prependContactsToContactsListQueries(
  queryClient: QueryClient,
  contacts: Array<{
    UUID: string
    Name: string
    Email: string
    Storage: string
  }>,
  storage?: string,
): void {
  if (contacts.length === 0) {
    return
  }

  for (const query of queryClient.getQueryCache().findAll({ queryKey: ['Contacts', 'GetContacts'] })) {
    const params = query.queryKey[2]

    if (
      storage != null &&
      storage !== '' &&
      storage !== 'all' &&
      params &&
      typeof params === 'object' &&
      'Storage' in params &&
      params.Storage !== storage &&
      params.Storage !== 'all'
    ) {
      continue
    }

    // Only patch the first page of the matching storage (Offset 0).
    if (
      params &&
      typeof params === 'object' &&
      'Offset' in params &&
      Number((params as { Offset?: unknown }).Offset) !== 0
    ) {
      continue
    }

    queryClient.setQueryData(query.queryKey, (current: unknown) => {
      if (!current || typeof current !== 'object') {
        return current
      }

      const record = current as Record<string, unknown>
      const existingList = Array.isArray(record.List) ? record.List : []
      const existingUuids = new Set(
        existingList.map((entry) => readContactUuid(entry)).filter((uuid) => uuid !== ''),
      )

      const entriesToAdd = contacts
        .filter((contact) => !existingUuids.has(contact.UUID))
        .map((contact) => ({
          UUID: contact.UUID,
          FullName: contact.Name,
          Name: contact.Name,
          ViewEmail: contact.Email,
          Storage: contact.Storage,
          IsTeam: false,
          ItsMe: false,
          HasPgpPublicKey: false,
          IsGroup: false,
          ReadOnly: false,
        }))

      if (entriesToAdd.length === 0) {
        return current
      }

      const rawCount = record.ContactCount
      const contactCount =
        typeof rawCount === 'number' && Number.isFinite(rawCount)
          ? Math.trunc(rawCount) + entriesToAdd.length
          : existingList.length + entriesToAdd.length

      return {
        ...record,
        ContactCount: contactCount,
        List: [...entriesToAdd, ...existingList],
      }
    })
  }
}
