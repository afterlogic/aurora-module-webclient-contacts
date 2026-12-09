import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { queryClient } from '@/api-client'
import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import { ModalDismissedError } from '@/commons/store/modal.types'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { formatFullEmail } from '@/commons/utils/parseContact'
import { composeMessageToAddresses } from '@/features/mail-compose/utils/composePublicApi'

import { SharedAddressbookAccess } from '@/commons/config/contacts'
import { ContactSortOrder } from '../config/sortTypes'
import type { ContactsListPanelContext } from './contactsListPanelContext'
import { injectContactsListPanel } from './contactsListPanelContext'
import { triggerReceivedAnim } from './contactsReceivedAnim'
import { useContactsGroupsPanel } from './useContactsGroupsPanel'
import { useContactsSettings } from './useContactsSettings'
import { useContactsStorages } from './useContactsStorages'
import { useAddContactsToGroupMutation } from '../queries/addContactsToGroup.mutation'
import { useDeleteContactsMutation } from '../queries/deleteContacts.mutation'
import { CONTACTS_GROUPS_QUERY_KEY } from '../queries/getGroups.query'
import { useRemoveContactsFromGroupMutation } from '../queries/removeContactsFromGroup.mutation'
import { useUpdateSharedContactsMutation } from '../queries/updateSharedContacts.mutation'
import { exportContacts } from '../utils/exportContacts'
import {
  removeContactsFromContactsListQueries,
  restoreContactsListQueries,
  snapshotContactsListQueries,
} from '../utils/contactsListCache'
import { invalidateContactsAfterSharedToggle } from '../utils/sharedContactsMutation'
import { buildContactsSortList } from '../utils/resolveContactsSort'
import { markVcardsNonexistentByUid } from '../utils/vcardAttachmentCache'

export function useContactsListToolbar(providedListPanel?: ContactsListPanelContext) {
  const router = useRouter()
  const { confirm } = useModal()
  const listPanel = providedListPanel ?? injectContactsListPanel()
  const { settings, contactsSortBy } = useContactsSettings()
  const { addressBooksFromApi, getStorageDisplayName } = useContactsStorages()
  const {
    showPersonalContacts,
    showSharedToAllContacts,
    groups,
    groupsQuery,
  } = useContactsGroupsPanel()

  const deleteContactsMutation = useDeleteContactsMutation()
  const updateSharedContactsMutation = useUpdateSharedContactsMutation()
  const removeContactsFromGroupMutation = useRemoveContactsFromGroupMutation()
  const addContactsToGroupMutation = useAddContactsToGroupMutation()

  const {
    contacts,
    listCheckedOrSelected,
    selectedStorage,
    selectedGroupUUID,
    selectedContactUUID,
    totalCount,
    sortBy,
    sortOrder,
    isListLoading,
    contactsQuery,
    getCheckedContactUuids,
    ensureSelectedContactChecked,
    clearCheckedUuids,
    executeSort,
    navigateToRoute,
  } = listPanel

  const selectedAddressBook = computed(() =>
    addressBooksFromApi.value.find((addressBook) => addressBook.Id === selectedStorage.value) ??
    null,
  )

  const isAddressBookSelected = computed(() => selectedAddressBook.value != null)
  const isTeamStorageSelected = computed(() => selectedStorage.value === 'team')
  const isSelectedAddressbookSharedForReading = computed(() => {
    const addressBook = selectedAddressBook.value

    return (
      addressBook != null &&
      addressBook.Shared === true &&
      addressBook.Access === SharedAddressbookAccess.Read
    )
  })

  const isCheckedOrSelected = computed(() => listPanel.listCheckedOrSelected.value.length > 0)

  const selectedCount = computed(
    () =>
      listPanel.listCheckedOrSelected.value.filter((contact) => !contact.ReadOnly).length,
  )

  const isEnableCreateContact = computed(
    () => !isTeamStorageSelected.value && !isSelectedAddressbookSharedForReading.value,
  )

  const isDeleteVisible = computed(
    () =>
      !isTeamStorageSelected.value &&
      ((showPersonalContacts.value && selectedStorage.value === 'personal') ||
        (showSharedToAllContacts.value && selectedStorage.value === 'shared') ||
        (isAddressBookSelected.value && !isSelectedAddressbookSharedForReading.value)),
  )

  const visibleShareCommand = computed(
    () =>
      showPersonalContacts.value &&
      showSharedToAllContacts.value &&
      selectedStorage.value === 'personal',
  )

  const visibleUnshareCommand = computed(
    () =>
      showPersonalContacts.value &&
      showSharedToAllContacts.value &&
      selectedStorage.value === 'shared',
  )

  const visibleRemoveFromGroup = computed(
    () => showPersonalContacts.value && selectedStorage.value === 'group',
  )

  const isImportAllowed = computed(
    () => !isTeamStorageSelected.value && !isSelectedAddressbookSharedForReading.value,
  )

  const allowComposeMessageToAddresses = computed(() => isAppModuleConfigured('mail'))

  const bSortEnabled = computed(
    () =>
      contactsSortBy.value.allow &&
      contactsSortBy.value.displayOptions.length > 0,
  )

  const sortList = computed(() =>
    buildContactsSortList(contactsSortBy.value.displayOptions).map((item) => ({
      sortBy: item.sortBy,
      label: t(item.labelKey),
    })),
  )

  const exportFormats = computed(() =>
    settings.value.importExportFormats
      .filter((format): format is string => typeof format === 'string' && format.trim() !== '')
      .map((format) => format.toLowerCase()),
  )

  const visibleImportExport = computed(() => exportFormats.value.length > 0)

  const enableExport = computed(() => totalCount.value > 0)

  const refreshIndicator = computed(
    () => isListLoading.value || groupsQuery.isFetching.value,
  )

  const resolvedSortBy = computed(() =>
    sortBy.value !== '' ? sortBy.value : contactsSortBy.value.defaultSortBy,
  )

  const resolvedSortOrder = computed(() =>
    sortOrder.value !== '' ? sortOrder.value : contactsSortBy.value.defaultSortOrder,
  )

  const sortOrderAsc = computed(() => resolvedSortOrder.value === 'Asc')

  function getEditableCheckedUuids(): string[] {
    return listPanel.listCheckedOrSelected.value
      .filter((contact) => !contact.ReadOnly && !contact.IsGroup)
      .map((contact) => contact.UUID)
  }

  async function refreshContactsAndGroups(): Promise<void> {
    await Promise.all([
      contactsQuery.refetch(),
      groupsQuery.refetch(),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetStorages'] }),
    ])
  }

  function onNewContactClick(): void {
    if (!isEnableCreateContact.value) {
      return
    }

    const groupUUID = selectedStorage.value === 'group' ? selectedGroupUUID.value : ''
    const storage = selectedStorage.value !== '' ? selectedStorage.value : 'personal'

    navigateToRoute({
      groupUUID,
      storage,
      contactUUID: '',
      action: 'create-contact',
    })
  }

  function onNewGroupClick(): void {
    ensureSelectedContactChecked()

    const groupUUID = selectedStorage.value === 'group' ? selectedGroupUUID.value : ''

    navigateToRoute({
      groupUUID,
      contactUUID: '',
      action: 'create-group',
    })
  }

  function getEditableDeleteTargets() {
    return listPanel.listCheckedOrSelected.value.filter((contact) => !contact.ReadOnly)
  }

  async function onDeleteClick(): Promise<void> {
    if (listPanel.selectedStorage.value === 'group') {
      await onRemoveFromGroupClick()
      return
    }

    if (!isDeleteVisible.value) {
      return
    }

    const editableContacts = getEditableDeleteTargets()
    const count = editableContacts.length

    if (count === 0) {
      return
    }

    try {
      await confirm({
        message: t('CONTACTSWEBCLIENT/CONFIRM_DELETE_CONTACTS_PLURAL', {}, undefined, count),
        okText: t('COREWEBCLIENT/ACTION_DELETE'),
      })
    } catch (error) {
      if (error instanceof ModalDismissedError) {
        return
      }

      throw error
    }

    const uuids = editableContacts.map((contact) => contact.UUID)
    const listSnapshots = snapshotContactsListQueries(queryClient)

    if (uuids.includes(selectedContactUUID.value)) {
      navigateToRoute({
        contactUUID: '',
        action: '',
      })
    }

    removeContactsFromContactsListQueries(queryClient, uuids, selectedStorage.value)
    clearCheckedUuids()
    markVcardsNonexistentByUid(uuids)

    try {
      await deleteContactsMutation.mutateAsync({
        Storage: selectedStorage.value,
        UUIDs: uuids,
      })

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] }),
        queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContactsByEmails'] }),
      ])
    } catch {
      restoreContactsListQueries(queryClient, listSnapshots)
    }
  }

  async function onRemoveFromGroupClick(): Promise<void> {
    if (!isCheckedOrSelected.value || selectedGroupUUID.value === '') {
      return
    }

    const contactUUIDs = getEditableCheckedUuids()

    if (contactUUIDs.length === 0) {
      return
    }

    const listSnapshots = snapshotContactsListQueries(queryClient)

    if (contactUUIDs.includes(selectedContactUUID.value)) {
      navigateToRoute({
        contactUUID: '',
        action: '',
      })
    }

    removeContactsFromContactsListQueries(queryClient, contactUUIDs)
    clearCheckedUuids()

    try {
      await removeContactsFromGroupMutation.mutateAsync({
        GroupUUID: selectedGroupUUID.value,
        ContactUUIDs: contactUUIDs,
      })

      await queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] })
    } catch {
      restoreContactsListQueries(queryClient, listSnapshots)
    }
  }

  async function onShareClick(): Promise<void> {
    if (!isCheckedOrSelected.value) {
      return
    }

    const uuids = listPanel.listCheckedOrSelected.value
      .filter((contact) => contact.Storage !== 'team')
      .map((contact) => contact.UUID)
      .filter((uuid) => uuid !== '')

    if (uuids.length === 0) {
      return
    }

    const currentStorage = selectedStorage.value
    const isAllStorage = currentStorage === 'all'
    const selectedUuid = selectedContactUUID.value
    const listSnapshots = !isAllStorage ? snapshotContactsListQueries(queryClient) : null

    triggerReceivedAnim(
      currentStorage === 'shared' ? 'storage:personal' : 'storage:shared',
    )

    if (!isAllStorage && uuids.includes(selectedUuid)) {
      navigateToRoute({
        contactUUID: '',
        action: '',
      })
    }

    if (!isAllStorage) {
      removeContactsFromContactsListQueries(queryClient, uuids, currentStorage)
    }

    try {
      await updateSharedContactsMutation.mutateAsync({ UUIDs: uuids })

      clearCheckedUuids()
      await invalidateContactsAfterSharedToggle(queryClient, uuids, {
        waitForListCollapse: !isAllStorage,
      })
    } catch {
      if (listSnapshots != null) {
        restoreContactsListQueries(queryClient, listSnapshots)
      }
    }
  }

  async function onComposeMessageClick(): Promise<void> {
    if (!allowComposeMessageToAddresses.value || !isCheckedOrSelected.value) {
      return
    }

    const emails = listPanel.listCheckedOrSelected.value
      .map((contact) =>
        contact.Email !== '' ? formatFullEmail(contact.Name, contact.Email) : '',
      )
      .filter((email) => email !== '')

    const emailList = [...new Set(emails)].join(', ')

    if (emailList === '') {
      return
    }

    await composeMessageToAddresses(router, emailList)
  }

  async function onAddContactsToGroupClick(groupUUID: string): Promise<void> {
    if (!isCheckedOrSelected.value || groupUUID === '') {
      return
    }

    const contactUUIDs = getEditableCheckedUuids()

    if (contactUUIDs.length === 0) {
      return
    }

    // Legacy: oGroup.recivedAnim(true) before AddContactsToGroup.
    triggerReceivedAnim(`group:${groupUUID}`)

    try {
      await addContactsToGroupMutation.mutateAsync({
        GroupUUID: groupUUID,
        ContactUUIDs: contactUUIDs,
      })

      await queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] })
      await queryClient.invalidateQueries({ queryKey: CONTACTS_GROUPS_QUERY_KEY })

      if (selectedContactUUID.value !== '') {
        await queryClient.invalidateQueries({
          queryKey: ['Contacts', 'GetContact', { UUID: selectedContactUUID.value }],
        })
      }
    } catch {
      // API errors are handled inside mutations.
    }
  }

  function onImportClick(): void {
    if (!isImportAllowed.value) {
      return
    }

    if (isAddressBookSelected.value) {
      navigateToRoute({
        storage: selectedStorage.value,
        groupUUID: '',
        search: '',
        page: 1,
        contactUUID: '',
        action: 'import',
      })
      return
    }

    navigateToRoute({
      storage: 'personal',
      groupUUID: '',
      search: '',
      page: 1,
      contactUUID: '',
      action: 'import',
    })
  }

  async function onExportClick(format: string): Promise<void> {
    if (!enableExport.value) {
      return
    }

    let storage = selectedStorage.value
    const groupUUID = selectedGroupUUID.value
    const checkedUuids = getCheckedContactUuids()

    if (storage === 'group') {
      storage = 'all'
    }

    let fileName = getStorageDisplayName(storage)

    if (groupUUID !== '') {
      const group = groups.value.find((entry) => entry.UUID === groupUUID)

      if (group) {
        fileName = group.Name
      }
    }

    try {
      await exportContacts(
        {
          Format: format,
          Storage: storage,
          GroupUUID: groupUUID,
          ContactUUIDs: checkedUuids,
        },
        fileName,
      )
    } catch {
      // Export errors are surfaced by the API layer when applicable.
    }
  }

  function onSortClick(nextSortBy: string): void {
    executeSort(nextSortBy)
  }

  return {
    showPersonalContacts,
    groups,
    exportFormats,
    sortList,
    selectedCount,
    isEnableCreateContact,
    isCheckedOrSelected,
    isDeleteVisible,
    visibleShareCommand,
    visibleUnshareCommand,
    visibleRemoveFromGroup,
    isImportAllowed,
    allowComposeMessageToAddresses,
    bSortEnabled,
    visibleImportExport,
    enableExport,
    refreshIndicator,
    resolvedSortBy,
    sortOrderAsc,
    sortOrderDesc: computed(() => resolvedSortOrder.value === 'Desc'),
    sortOrderEnumAsc: ContactSortOrder.Asc,
    sortOrderEnumDesc: ContactSortOrder.Desc,
    isTeamStorageSelected,
    isSelectedAddressbookSharedForReading,
    refreshContactsAndGroups,
    onNewGroupClick,
    onNewContactClick,
    onDeleteClick,
    onRemoveFromGroupClick,
    onShareClick,
    onComposeMessageClick,
    onAddContactsToGroupClick,
    onImportClick,
    onExportClick,
    onSortClick,
  }
}
