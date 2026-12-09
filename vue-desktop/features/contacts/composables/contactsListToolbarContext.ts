import { inject, type InjectionKey } from 'vue'

import type { useContactsListToolbar } from './useContactsListToolbar'

export type ContactsListToolbarContext = ReturnType<typeof useContactsListToolbar>

export const contactsListToolbarKey: InjectionKey<ContactsListToolbarContext> =
  Symbol('contactsListToolbar')

export function injectContactsListToolbar(): ContactsListToolbarContext {
  const toolbar = inject(contactsListToolbarKey)

  if (!toolbar) {
    throw new Error('contactsListToolbarKey provider is required')
  }

  return toolbar
}
