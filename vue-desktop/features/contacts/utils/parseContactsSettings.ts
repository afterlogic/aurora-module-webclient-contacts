import { CONTACTS_DEFAULT_STORAGE } from '@/commons/config/contacts'
import { t } from '@/commons/i18n/i18n'
import { resolveWebclientActionUrl } from '@/commons/utils/resolveWebclientActionUrl'
import { getRawSetting } from '@/commons/utils/settings'

import type { ContactStorage, ContactsModuleSettings, ContactsSortBySettings } from '../types/contactsSettings'

function readSection(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>
  }

  return {}
}

function readPositiveInt(value: unknown, defaultValue: number): number {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return defaultValue
  }

  return Math.trunc(parsed)
}

function readString(value: unknown, defaultValue = ''): string {
  return typeof value === 'string' ? value : defaultValue
}

function readBool(value: unknown, defaultValue: boolean): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (value === false || value === 'false' || value === 'False') {
    return false
  }

  return defaultValue
}

function parseStorages(raw: unknown): ContactStorage[] {
  if (!Array.isArray(raw)) {
    return []
  }

  return raw
    .map((entry): ContactStorage | null => {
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

      const entityId = readPositiveInt(record.EntityId, 0)

      if (entityId > 0) {
        storage.EntityId = entityId
      }

      if (typeof record.Owner === 'string' && record.Owner !== '') {
        storage.Owner = record.Owner
      }

      if (typeof record.CTag === 'string') {
        storage.CTag = record.CTag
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
    })
    .filter((entry): entry is ContactStorage => entry != null)
}

function parseSortConfig(raw: unknown): ContactsSortBySettings {
  if (!raw || typeof raw !== 'object') {
    return {
      allow: false,
      displayOptions: [],
      defaultSortBy: 'Name',
      defaultSortOrder: 'Desc',
    }
  }

  const config = raw as Record<string, unknown>

  return {
    allow: readBool(config.Allow, false),
    displayOptions: Array.isArray(config.DisplayOptions) ? config.DisplayOptions : [],
    defaultSortBy: readString(config.DefaultSortBy, 'Name'),
    defaultSortOrder: readString(config.DefaultSortOrder, 'Desc'),
  }
}

function appendVirtualStorages(storages: ContactStorage[]): ContactStorage[] {
  if (storages.length === 0) {
    return storages
  }

  return [
    ...storages,
    {
      Id: 'all',
      DisplayName: t('CONTACTSWEBCLIENT/LABEL_STORAGE_ALL'),
    },
    {
      Id: 'group',
      DisplayName: 'group',
    },
  ]
}

export function parseContactsSettings(raw: unknown): ContactsModuleSettings {
  const section = readSection(raw)
  const storages = appendVirtualStorages(parseStorages(section.Storages))
  const addressBooks = storages.filter((storage) => storage.CTag != null)

  return {
    contactsPerPage: readPositiveInt(section.ContactsPerPage, 20),
    importContactsLink: resolveWebclientActionUrl(readString(section.ImportContactsLink)),
    addressBooks,
    storages,
    defaultStorage: CONTACTS_DEFAULT_STORAGE,
    allowAddressBooksManagement: readBool(section.AllowAddressBooksManagement, false),
    importExportFormats: Array.isArray(section.ImportExportFormats) ? section.ImportExportFormats : [],
    saveVcfServerModuleName: readString(section.SaveVcfServerModuleName),
    contactsSortBy: parseSortConfig(section.ContactsSortBy),
  }
}

export function mergeContactsStorages(
  bootstrapStorages: ContactStorage[],
  addressBooksFromApi: ContactStorage[],
): ContactStorage[] {
  if (addressBooksFromApi.length === 0) {
    return bootstrapStorages
  }

  const baseStorages = bootstrapStorages.filter((storage) => storage.Display === undefined)

  return [...baseStorages, ...addressBooksFromApi]
}

export function parseContactsSettingsFromBootstrap(): ContactsModuleSettings {
  return parseContactsSettings(getRawSetting('Contacts'))
}
