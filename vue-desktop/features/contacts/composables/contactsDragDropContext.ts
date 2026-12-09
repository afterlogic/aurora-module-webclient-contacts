import { inject, type InjectionKey } from 'vue'

import type { useContactsDragDrop } from './useContactsDragDrop'

export type ContactsDragDropContext = ReturnType<typeof useContactsDragDrop>

export const contactsDragDropKey: InjectionKey<ContactsDragDropContext> =
  Symbol('contactsDragDrop')

export function injectContactsDragDrop(): ContactsDragDropContext {
  const dragDrop = inject(contactsDragDropKey)

  if (!dragDrop) {
    throw new Error('contactsDragDropKey provider is required')
  }

  return dragDrop
}
