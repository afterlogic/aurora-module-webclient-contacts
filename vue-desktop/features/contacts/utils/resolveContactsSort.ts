import { getRawSetting } from '@/commons/utils/settings'

import {
  ContactSortOrder,
  DEFAULT_CONTACT_SORT_FIELD_MAP,
  type ContactSortOrderValue,
} from '../config/sortTypes'
import type { ContactsSortBySettings } from '../types/contactsSettings'

function getContactSortFieldMap(): Record<string, number> {
  const raw = getRawSetting('Contacts')

  if (!raw || typeof raw !== 'object') {
    return DEFAULT_CONTACT_SORT_FIELD_MAP
  }

  const sortField = (raw as Record<string, unknown>).SortField

  if (!sortField || typeof sortField !== 'object' || Array.isArray(sortField)) {
    return DEFAULT_CONTACT_SORT_FIELD_MAP
  }

  const map: Record<string, number> = {}

  for (const [key, value] of Object.entries(sortField)) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      map[key] = value
    }
  }

  return Object.keys(map).length > 0 ? map : DEFAULT_CONTACT_SORT_FIELD_MAP
}

export function resolveContactSortField(sortBy: string): number {
  const map = getContactSortFieldMap()

  return map[sortBy] ?? map.Name ?? DEFAULT_CONTACT_SORT_FIELD_MAP.Name ?? 1
}

export function resolveContactSortOrder(sortOrder: string): ContactSortOrderValue {
  if (sortOrder === 'Asc') {
    return ContactSortOrder.Asc
  }

  return ContactSortOrder.Desc
}

export function getDefaultContactsSortParams(contactsSortBy: ContactsSortBySettings): {
  SortField: number
  SortOrder: ContactSortOrderValue
} {
  return {
    SortField: resolveContactSortField(contactsSortBy.defaultSortBy),
    SortOrder: resolveContactSortOrder(contactsSortBy.defaultSortOrder),
  }
}

export interface ContactsSortListItem {
  sortBy: string
  labelKey: string
}

export function buildContactsSortList(displayOptions: unknown[]): ContactsSortListItem[] {
  const fieldMap = getContactSortFieldMap()

  return displayOptions
    .filter((option): option is string => typeof option === 'string' && option.trim() !== '')
    .filter((option) => fieldMap[option] != null)
    .map((option) => ({
      sortBy: option,
      labelKey: `CONTACTSWEBCLIENT/SORT_OPTION_${option.toUpperCase()}`,
    }))
}
