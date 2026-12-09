import type { ContactStorage } from '../types/contactsSettings'

export interface ContactsRouteState {
  storage: string
  groupUUID: string
  search: string
  page: number
  contactUUID: string
  action: string
}

export interface ParseContactsRouteOptions {
  storages: ContactStorage[]
  defaultStorage: string
}

function isPageParam(segment: string): boolean {
  return segment.startsWith('p') && /^p[1-9]\d*$/.test(segment)
}

function isContactParam(segment: string): boolean {
  return segment.startsWith('cnt')
}

export function isContactsCreationAction(action: string | undefined): boolean {
  return action === 'create-contact' || action === 'create-group'
}

function isActionParam(segment: string): boolean {
  return isContactsCreationAction(segment) || segment === 'import'
}

function checkStorageExists(storageId: string, storages: ContactStorage[]): boolean {
  return storages.some((storage) => storage.Id === storageId)
}

export function parseContactsRoute(
  segments: string[],
  options: ParseContactsRouteOptions,
): ContactsRouteState {
  let index = 0
  let storage = options.defaultStorage
  let groupUUID = ''
  let search = ''
  let page = 1
  let contactUUID = ''
  let action = ''

  if (segments.length === 0) {
    return { storage, groupUUID, search, page, contactUUID, action }
  }

  storage = segments[index] ?? options.defaultStorage
  index += 1

  if (!checkStorageExists(storage, options.storages)) {
    storage = options.defaultStorage
  }

  if (storage === 'group') {
    if (index < segments.length) {
      groupUUID = segments[index] ?? ''
      index += 1
    } else {
      storage = options.defaultStorage
    }
  }

  if (
    index < segments.length &&
    !isPageParam(segments[index] ?? '') &&
    !isContactParam(segments[index] ?? '') &&
    !isActionParam(segments[index] ?? '')
  ) {
    search = segments[index] ?? ''
    index += 1
  }

  if (index < segments.length && isPageParam(segments[index] ?? '')) {
    const pageSegment = segments[index] ?? ''
    page = Number(pageSegment.slice(1)) || 1
    index += 1

    if (page <= 0) {
      page = 1
    }
  }

  if (index < segments.length) {
    const tailSegment = segments[index] ?? ''

    if (isContactParam(tailSegment)) {
      contactUUID = tailSegment.slice(3)
    } else {
      action = tailSegment
    }
  }

  return {
    storage,
    groupUUID,
    search,
    page,
    contactUUID,
    action,
  }
}
