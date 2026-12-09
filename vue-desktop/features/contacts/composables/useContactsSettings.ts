import { computed } from 'vue'

import { parseContactsSettingsFromBootstrap } from '../utils/parseContactsSettings'
import { getContactsBootstrapSettingsRevision } from '../utils/updateContactsBootstrapSettings'

/**
 * Legacy loads contacts settings once from bootstrap appData only:
 * Settings.init(window.auroraAppData.Contacts)
 */
export function useContactsSettings() {
  const settingsRevision = getContactsBootstrapSettingsRevision()

  const settings = computed(() => {
    settingsRevision.value
    return parseContactsSettingsFromBootstrap()
  })

  const contactsPerPage = computed(() => settings.value.contactsPerPage)
  const storages = computed(() => settings.value.storages)
  const addressBooks = computed(() => settings.value.addressBooks)
  const defaultStorage = computed(() => settings.value.defaultStorage)
  const allowAddressBooksManagement = computed(
    () => settings.value.allowAddressBooksManagement,
  )
  const importContactsLink = computed(() => settings.value.importContactsLink)
  const contactsSortBy = computed(() => settings.value.contactsSortBy)

  function checkStorageExists(storageId: string): boolean {
    return storages.value.some((storage) => storage.Id === storageId)
  }

  return {
    settings,
    contactsPerPage,
    storages,
    addressBooks,
    defaultStorage,
    allowAddressBooksManagement,
    importContactsLink,
    contactsSortBy,
    checkStorageExists,
  }
}
