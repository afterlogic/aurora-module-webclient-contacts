import { onMounted, onUnmounted, type Ref } from 'vue'
import { useRoute } from 'vue-router'

import { useModalStore } from '@/commons/store/modal.store'

import type { ContactsListPanelContext } from './contactsListPanelContext'
import { CONTACTS_ROUTE_NAME } from '../config/hashModuleNames'

function isTextFieldFocused(): boolean {
  const element = document.activeElement

  if (!element) {
    return false
  }

  const tagName = element.tagName
  const tagType = element instanceof HTMLInputElement ? element.type.toLowerCase() : null
  const contentEditable = element instanceof HTMLElement ? element.contentEditable : null

  return (
    (tagName === 'INPUT' &&
      (tagType === 'text' ||
        tagType === 'password' ||
        tagType === 'email' ||
        tagType === 'search')) ||
    tagName === 'TEXTAREA' ||
    tagName === 'IFRAME' ||
    contentEditable === 'true'
  )
}

function hasModifierKey(event: KeyboardEvent): boolean {
  return event.ctrlKey || event.altKey || event.metaKey
}

export interface ContactsHotkeyActions {
  onDelete?: () => void | Promise<void>
  isCheckedOrSelected?: Ref<boolean>
}

export function useContactsHotkeys(
  listPanel: ContactsListPanelContext,
  actions: ContactsHotkeyActions = {},
): void {
  const route = useRoute()
  const modalStore = useModalStore()

  let firstContactNavFlag = false

  function isContactsRouteActive(): boolean {
    return route.name === CONTACTS_ROUTE_NAME
  }

  function onKeydown(event: KeyboardEvent): void {
    if (!isContactsRouteActive() || modalStore.stack.length > 0) {
      return
    }

    const contacts = listPanel.contacts.value
    const firstContact = contacts[0]
    const isSearchFocused = listPanel.isSearchFocused.value
    const firstContactSelected = firstContact?.selected ?? false
    const isCheckedOrSelected =
      actions.isCheckedOrSelected?.value ?? listPanel.listCheckedOrSelected.value.length > 0

    if (firstContact) {
      firstContactNavFlag = firstContactSelected
    }

    if (
      !isTextFieldFocused() &&
      !isSearchFocused &&
      (event.key === 's' || event.key === 'S') &&
      !hasModifierKey(event)
    ) {
      event.preventDefault()
      listPanel.focusSearchInput()
      return
    }

    if (
      !isTextFieldFocused() &&
      !isSearchFocused &&
      (event.key === 'a' || event.key === 'A') &&
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey
    ) {
      event.preventDefault()
      listPanel.toggleCheckAllContacts()
      return
    }

    if (
      !isTextFieldFocused() &&
      !isSearchFocused &&
      event.key === 'Delete' &&
      !hasModifierKey(event) &&
      !event.shiftKey &&
      contacts.length > 0 &&
      isCheckedOrSelected &&
      actions.onDelete
    ) {
      event.preventDefault()
      void actions.onDelete()
      return
    }

    if (!firstContact) {
      return
    }

    if (isSearchFocused && event.key === 'ArrowDown') {
      event.preventDefault()
      listPanel.blurSearchInput()
      listPanel.selectFirstContact()
      firstContactNavFlag = true
      return
    }

    if (
      !isSearchFocused &&
      firstContactNavFlag &&
      firstContactSelected &&
      event.key === 'ArrowUp'
    ) {
      event.preventDefault()
      listPanel.focusSearchInput()
      listPanel.clearContactSelection()
      firstContactNavFlag = false
      return
    }

    if (isTextFieldFocused() || isSearchFocused) {
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      listPanel.moveContactSelection('down')
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      listPanel.moveContactSelection('up')
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', onKeydown)
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', onKeydown)
  })
}
