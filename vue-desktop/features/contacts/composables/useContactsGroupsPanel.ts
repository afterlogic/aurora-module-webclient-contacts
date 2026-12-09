import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useSettingsStore } from '@/commons/store'

import { useGetContactGroupsQuery } from '../queries/getGroups.query'
import { buildContactsRoutePath } from '../utils/buildContactsRoute'
import { useContactsRoute } from './useContactsRoute'
import { useContactsSettings } from './useContactsSettings'
import { useContactsStorages } from './useContactsStorages'

export function useContactsGroupsPanel() {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const { allowAddressBooksManagement } = useContactsSettings()
  const { routeState } = useContactsRoute()
  const {
    storages,
    customAddressBooks,
    checkStorageExists,
    getStorageDisplayName,
  } = useContactsStorages()

  const groupsQuery = useGetContactGroupsQuery()

  const showPersonalContacts = computed(() => checkStorageExists('personal'))
  const showTeamContacts = computed(() => checkStorageExists('team'))
  const showSharedToAllContacts = computed(() => checkStorageExists('shared'))

  const showAllContacts = computed(() => {
    const visibleCount = [
      showPersonalContacts.value,
      showTeamContacts.value,
      showSharedToAllContacts.value,
    ].filter(Boolean).length

    return visibleCount > 1
  })

  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)
  const isTeamStorageSelected = computed(() => selectedStorage.value === 'team')

  const groups = computed(() => groupsQuery.data.value ?? [])

  const showGroupsSection = computed(
    () => showPersonalContacts.value && groups.value.length > 0,
  )

  const personalAddressBook = computed(() => ({
    Id: 'personal',
    DisplayName: getStorageDisplayName('personal'),
    Shared: false,
  }))

  const manageAddressBooksHash = computed(() => {
    if (!allowAddressBooksManagement.value) {
      return '#'
    }

    if (!settingsStore.isClientModuleAvailable('SettingsWebclient')) {
      return '#'
    }

    return '#/settings/manage-addressbooks'
  })

  function isStorageSelected(storageId: string): boolean {
    return selectedStorage.value === storageId
  }

  function isGroupSelected(groupUUID: string): boolean {
    return selectedStorage.value === 'group' && selectedGroupUUID.value === groupUUID
  }

  function changeGroupType(storageId: string): void {
    void router.push(
      buildContactsRoutePath({
        storage: storageId,
        groupUUID: '',
        search: '',
        page: 1,
      }),
    )
  }

  function onViewGroupClick(groupUUID: string): void {
    void router.push(
      buildContactsRoutePath({
        storage: 'group',
        groupUUID,
        search: '',
        page: 1,
      }),
    )
  }

  function onStorageItemClick(storageId: string): void {
    changeGroupType(storageId)
  }

  return {
    storages,
    customAddressBooks,
    groups,
    showAllContacts,
    showPersonalContacts,
    showSharedToAllContacts,
    showTeamContacts,
    showGroupsSection,
    selectedStorage,
    selectedGroupUUID,
    isTeamStorageSelected,
    manageAddressBooksHash,
    personalAddressBook,
    getStorageDisplayName,
    isStorageSelected,
    isGroupSelected,
    changeGroupType,
    onViewGroupClick,
    onStorageItemClick,
    groupsQuery,
  }
}
