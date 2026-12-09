import { inject, type InjectionKey } from 'vue'

import type { useContactsListPanel } from './useContactsListPanel'

export type ContactsListPanelContext = ReturnType<typeof useContactsListPanel>

export const contactsListPanelKey: InjectionKey<ContactsListPanelContext> =
  Symbol('contactsListPanel')

export function injectContactsListPanel(): ContactsListPanelContext {
  const listPanel = inject(contactsListPanelKey)

  if (!listPanel) {
    throw new Error('contactsListPanelKey provider is required')
  }

  return listPanel
}
