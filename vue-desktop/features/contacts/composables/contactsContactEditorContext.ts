import type { InjectionKey } from 'vue'

import type { useContactsContactEditor } from './useContactsContactEditor'

export type ContactsContactEditorContext = ReturnType<typeof useContactsContactEditor>

export const contactsContactEditorKey: InjectionKey<ContactsContactEditorContext> =
  Symbol('contactsContactEditor')
