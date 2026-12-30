import type { DesktopModule } from '@/commons/desktopModules'
import { registerContactsSettingsTabs } from '@/features/contacts/registerSettingsTabs'
import { createContactsRoutes } from '@/features/contacts/router'
import { registerContactsHeaderItem } from '@/features/contacts/registerHeader'
import { registerContactsWebclientApi } from '@/features/contacts/utils/contactsPublicApi'
import { registerContactsNewItem } from '@/features/contacts/registerNewItem'

import ContactsAppHost from '@/features/contacts/components/ContactsAppHost.vue'

export default {
  settingsTabs: { order: 30, register: registerContactsSettingsTabs },
  routes: createContactsRoutes,
  registerMain(router) {
    registerContactsHeaderItem()
    registerContactsWebclientApi(router)
  },
  registerNewItems: registerContactsNewItem,
  appComponent: ContactsAppHost,
} satisfies DesktopModule
