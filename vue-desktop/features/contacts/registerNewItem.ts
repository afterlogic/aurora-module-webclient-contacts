import type { Router } from 'vue-router'

import { useAppNewItemStore } from '@/commons/store/appNewItem.store'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { t } from '@/commons/i18n/i18n'

import { navigateToNewContact } from './utils/navigateToNewContact'

export function registerContactsNewItem(router: Router): void {
  if (!isAppModuleConfigured('contacts')) {
    return
  }

  const newItemStore = useAppNewItemStore()

  newItemStore.registerItem({
    id: 'contacts',
    title: t('CONTACTSWEBCLIENT/ACTION_NEW_CONTACT'),
    className: 'item_contacts',
    order: 3,
    column: 1,
    handler: () => {
      navigateToNewContact(router, router.currentRoute.value.path)
    },
  })
}
