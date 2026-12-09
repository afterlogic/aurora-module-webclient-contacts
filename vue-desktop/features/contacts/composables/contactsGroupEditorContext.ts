import type { InjectionKey } from 'vue'

import type { useContactsGroupEditor } from './useContactsGroupEditor'

export type ContactsGroupEditorContext = ReturnType<typeof useContactsGroupEditor>

export const contactsGroupEditorKey: InjectionKey<ContactsGroupEditorContext> =
  Symbol('contactsGroupEditor')
