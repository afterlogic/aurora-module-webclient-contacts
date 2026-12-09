import { computed } from 'vue'

import { injectContactsListPanel } from './contactsListPanelContext'
import { useContactsRoute } from './useContactsRoute'
import { useContactsSettings } from './useContactsSettings'
import { useContactsStorages } from './useContactsStorages'
import { SharedAddressbookAccess } from '@/commons/config/contacts'

export function useContactsGroupsToolbar() {
  const listPanel = injectContactsListPanel()
  const { routeState } = useContactsRoute()
  const { checkStorageExists } = useContactsSettings()
  const { addressBooksFromApi } = useContactsStorages()

  const showPersonalContacts = computed(() => checkStorageExists('personal'))

  const selectedAddressBook = computed(() =>
    addressBooksFromApi.value.find(
      (addressBook) => addressBook.Id === routeState.value.storage,
    ) ?? null,
  )

  const isTeamStorageSelected = computed(() => routeState.value.storage === 'team')

  const isSelectedAddressbookSharedForReading = computed(() => {
    const addressBook = selectedAddressBook.value

    return (
      addressBook != null &&
      addressBook.Shared === true &&
      addressBook.Access === SharedAddressbookAccess.Read
    )
  })

  const isEnableCreateContact = computed(
    () => !isTeamStorageSelected.value && !isSelectedAddressbookSharedForReading.value,
  )

  function onNewContactClick(): void {
    if (!showPersonalContacts.value || !isEnableCreateContact.value) {
      return
    }

    const storage = routeState.value.storage !== '' ? routeState.value.storage : 'personal'
    const groupUUID = storage === 'group' ? routeState.value.groupUUID : ''

    listPanel.navigateToRoute({
      storage,
      groupUUID,
      contactUUID: '',
      action: 'create-contact',
    })
  }

  return {
    isEnableCreateContact,
    onNewContactClick,
  }
}
