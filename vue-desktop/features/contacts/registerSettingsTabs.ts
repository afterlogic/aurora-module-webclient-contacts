import { markRaw } from 'vue'

import { isAppModuleConfigured } from '@/commons/utils/appModules'

import AddressBooksSettingsForm from './components/settings/AddressBooksSettingsForm.vue'
import ContactsSettingsForm from './components/settings/ContactsSettingsForm.vue'
import { registerSettingsTab } from '@/features/settings/utils/settingsTabsRegistry'
import { parseContactsSettingsFromBootstrap } from './utils/parseContactsSettings'

export function registerContactsSettingsTabs(): void {
  if (!isAppModuleConfigured('contacts')) {
    return
  }

  const contactsSettings = parseContactsSettingsFromBootstrap()

  registerSettingsTab({
    name: 'contacts',
    titleKey: 'CONTACTSWEBCLIENT/LABEL_SETTINGS_TAB',
    component: markRaw(ContactsSettingsForm),
  })

  if (contactsSettings.allowAddressBooksManagement) {
    registerSettingsTab({
      name: 'manage-addressbooks',
      titleKey: 'CONTACTSWEBCLIENT/LABEL_MANAGE_ADDRESSBOOK_SETTINGS_TAB',
      component: markRaw(AddressBooksSettingsForm),
    })
  }
}
