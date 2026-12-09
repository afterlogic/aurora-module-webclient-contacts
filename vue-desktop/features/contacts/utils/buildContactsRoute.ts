import { getContactsPath } from '../config/hashModuleNames'

export interface BuildContactsRouteOptions {
  storage?: string
  groupUUID?: string
  search?: string
  page?: number
  contactUUID?: string
  action?: string
}

export function buildContactsRouteSegments(options: BuildContactsRouteOptions = {}): string[] {
  const segments = ['contacts']

  if (options.storage && options.storage !== '') {
    segments.push(options.storage)
  }

  if (options.groupUUID && options.groupUUID !== '') {
    segments.push(options.groupUUID)
  }

  if (options.search && options.search !== '') {
    segments.push(options.search)
  }

  if (options.page != null && options.page > 1) {
    segments.push(`p${options.page}`)
  }

  if (options.contactUUID && options.contactUUID !== '') {
    segments.push(`cnt${options.contactUUID}`)
  }

  if (options.action && options.action !== '') {
    segments.push(options.action)
  }

  return segments
}

export function buildContactsRoutePath(options: BuildContactsRouteOptions = {}): string {
  return `/${buildContactsRouteSegments(options).join('/')}`
}

export function buildContactsRouteHash(options: BuildContactsRouteOptions = {}): string {
  return `#/${buildContactsRouteSegments(options).join('/')}`
}

export function getContactsBasePath(): string {
  return getContactsPath()
}
