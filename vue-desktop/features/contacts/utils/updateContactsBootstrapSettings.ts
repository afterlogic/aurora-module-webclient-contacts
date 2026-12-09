import { ref } from 'vue'

import { patchAppDataSection } from '@/commons/utils/storages/storages'

const contactsSettingsRevision = ref(0)

export function notifyContactsBootstrapSettingsChanged(): void {
  contactsSettingsRevision.value += 1
}

export function getContactsBootstrapSettingsRevision(): typeof contactsSettingsRevision {
  return contactsSettingsRevision
}

export function updateContactsPerPageInBootstrap(value: number): void {
  patchAppDataSection('Contacts', { ContactsPerPage: value })
  notifyContactsBootstrapSettingsChanged()
}
