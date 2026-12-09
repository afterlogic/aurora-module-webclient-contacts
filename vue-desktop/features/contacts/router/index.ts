import type { RouteRecordRaw } from 'vue-router'

import { CONTACTS_ROUTE_NAME, getContactsPath } from '../config/hashModuleNames'

export function createContactsRoutes(): RouteRecordRaw[] {
  return [
    {
      path: `${getContactsPath()}/:pathMatch(.*)*`,
      name: CONTACTS_ROUTE_NAME,
      component: () => import('../views/ContactsView.vue'),
    },
  ]
}
