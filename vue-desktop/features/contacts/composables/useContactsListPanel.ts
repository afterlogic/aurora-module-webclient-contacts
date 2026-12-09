import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { t } from '@/commons/i18n/i18n'
import { useSettingsStore } from '@/commons/store'

import {
  buildContactsListNavigationKey,
  useContactsListLoading,
} from './useContactsListLoading'
import { useContactsRoute } from './useContactsRoute'
import { useContactsSettings } from './useContactsSettings'
import { useGetContactsQuery } from '../queries/getContacts.query'
import type { ContactListItem, ContactListItemView } from '../types/contactListItem'
import { buildContactsRoutePath } from '../utils/buildContactsRoute'
import { getFormatDependentText } from '../utils/getFormatDependentText'
import { isContactsCreationAction } from '../utils/parseContactsRoute'
import {
  getDefaultContactsSortParams,
  resolveContactSortField,
  resolveContactSortOrder,
} from '../utils/resolveContactsSort'

export function useContactsListPanel() {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const { contactsPerPage, contactsSortBy, settings } = useContactsSettings()
  const { routeState } = useContactsRoute()

  const isSearchFocused = ref(false)
  const searchInputElement = ref<HTMLInputElement | null>(null)
  const searchInput = ref('')
  const checkedUuids = ref<Set<string>>(new Set())
  /** Anchor for shift-range multi-select (legacy CSelector.oLast). */
  const lastAnchorUuid = ref<string | null>(null)
  const contactSelectedFromList = ref('')
  const sortBy = ref('')
  const sortOrder = ref('')

  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)
  const routeSearch = computed(() => routeState.value.search)
  const currentPage = computed(() => routeState.value.page)
  const selectedContactUUID = computed(() => routeState.value.contactUUID)

  const isSearch = computed(() => routeSearch.value !== '')
  const isOpenPgpEnabled = computed(() => settingsStore.isClientModuleAvailable('OpenPgpWebclient'))

  const apiGroupUUID = computed(() =>
    selectedStorage.value === 'group' && selectedGroupUUID.value !== ''
      ? selectedGroupUUID.value
      : '',
  )

  const apiStorage = computed(() =>
    apiGroupUUID.value !== '' ? 'all' : selectedStorage.value,
  )

  const defaultSort = computed(() => getDefaultContactsSortParams(contactsSortBy.value))

  watch(
    contactsSortBy,
    (config) => {
      if (sortBy.value === '') {
        sortBy.value = config.defaultSortBy
        sortOrder.value = config.defaultSortOrder
      }
    },
    { immediate: true },
  )

  const activeSortField = computed(() =>
    sortBy.value !== ''
      ? resolveContactSortField(sortBy.value)
      : defaultSort.value.SortField,
  )

  const activeSortOrder = computed(() =>
    sortOrder.value !== ''
      ? resolveContactSortOrder(sortOrder.value)
      : defaultSort.value.SortOrder,
  )

  const queryParams = computed(() => {
    const storage = apiStorage.value

    if (storage === '') {
      return null
    }

    const page = currentPage.value
    const perPage = contactsPerPage.value

    return {
      Offset: (page - 1) * perPage,
      Limit: perPage,
      SortField: activeSortField.value,
      SortOrder: activeSortOrder.value,
      Search: routeSearch.value,
      GroupUUID: apiGroupUUID.value,
      Storage: storage,
      storage: selectedStorage.value,
      groupUUID: selectedGroupUUID.value,
      search: routeSearch.value,
      page,
    }
  })

  const contactsQuery = useGetContactsQuery(
    computed(() => {
      const params = queryParams.value

      if (!params) {
        return null
      }

      return {
        Offset: params.Offset,
        Limit: params.Limit,
        SortField: params.SortField,
        SortOrder: params.SortOrder,
        Search: params.Search,
        GroupUUID: params.GroupUUID,
        Storage: params.Storage,
      }
    }),
  )

  const navigationKey = computed(() => {
    const params = queryParams.value

    if (!params) {
      return null
    }

    return buildContactsListNavigationKey({
      storage: params.storage,
      groupUUID: params.groupUUID,
      search: params.search,
      page: params.page,
    })
  })

  const { isListLoading } = useContactsListLoading({
    ...contactsQuery,
    navigationKey,
  })

  const parsedList = computed(() => {
    if (isListLoading.value && contactsQuery.isPlaceholderData.value) {
      return null
    }

    return contactsQuery.data.value ?? null
  })

  const contacts = computed((): ContactListItemView[] => {
    const list = parsedList.value?.list ?? []

    return list.map((contact) => ({
      ...contact,
      checked: checkedUuids.value.has(contact.UUID),
      selected: selectedContactUUID.value === contact.UUID,
    }))
  })

  const listCheckedOrSelected = computed((): ContactListItem[] => {
    const uuids = new Set(checkedUuids.value)
    const selectedUuid = selectedContactUUID.value

    if (selectedUuid !== '') {
      uuids.add(selectedUuid)
    }

    return contacts.value.filter((contact) => uuids.has(contact.UUID))
  })

  const totalCount = computed(() => parsedList.value?.contactCount ?? 0)
  const isEmptyList = computed(() => contacts.value.length === 0)

  const checkAll = computed({
    get: () => checkedUuids.value.size > 0,
    set: (value: boolean) => {
      if (!value) {
        checkedUuids.value = new Set()
        return
      }

      checkedUuids.value = new Set(contacts.value.map((contact) => contact.UUID))
    },
  })

  const checkAllIncomplete = computed(() => {
    const total = contacts.value.length
    const checkedCount = contacts.value.filter((contact) => contact.checked).length

    return checkedCount > 0 && checkedCount < total
  })

  const visibleCreateOrImportText = computed(() => {
    const storage = selectedStorage.value

    return (
      storage !== 'all' &&
      storage !== 'shared' &&
      storage !== 'team' &&
      storage !== 'group'
    )
  })

  const visibleDragNDropToGroupText = computed(() => selectedStorage.value === 'group')

  const infoCreateOrImport = computed(() => {
    const orImportInfo = getFormatDependentText('INFO_OR_IMPORT', settings.value.importExportFormats)
    const createInfo = t('CONTACTSWEBCLIENT/INFO_CREATE')

    return orImportInfo === '' ? `${createInfo}.` : `${createInfo} ${orImportInfo}.`
  })

  const searchText = computed(() =>
    t('CONTACTSWEBCLIENT/INFO_SEARCH_RESULT', {
      SEARCH: routeSearch.value,
    }),
  )

  const visibleInfoEmpty = computed(() => isEmptyList.value && !isListLoading.value)
  const visibleInfoLoading = computed(() => isEmptyList.value && isListLoading.value)
  const visibleInfoSearchBanner = computed(() => isSearch.value && !isEmptyList.value && !isListLoading.value)

  const showPagination = computed(() => {
    const perPage = contactsPerPage.value

    if (perPage <= 0) {
      return false
    }

    return Math.ceil(totalCount.value / perPage) > 1
  })

  watch(
    routeSearch,
    (search) => {
      searchInput.value = search
    },
    { immediate: true },
  )

  watch(
    contacts,
    (nextContacts) => {
      const availableUuids = new Set(nextContacts.map((contact) => contact.UUID))
      const nextChecked = new Set(
        [...checkedUuids.value].filter((uuid) => availableUuids.has(uuid)),
      )

      if (nextChecked.size !== checkedUuids.value.size) {
        checkedUuids.value = nextChecked
      }
    },
    { deep: true },
  )

  watch(selectedContactUUID, (uuid) => {
    if (uuid === '') {
      contactSelectedFromList.value = ''
    }
  })

  watch(
    [contacts, selectedContactUUID, isListLoading],
    ([nextContacts, uuid, loading]) => {
      if (loading || uuid === '' || contactSelectedFromList.value === '') {
        return
      }

      if (nextContacts.length === 0) {
        return
      }

      const isStillInList = nextContacts.some((contact) => contact.UUID === uuid)

      if (!isStillInList) {
        navigateToRoute({
          contactUUID: '',
          action: '',
        })
        contactSelectedFromList.value = ''
      }
    },
    { deep: true },
  )

  function navigateToRoute(options: {
    storage?: string
    groupUUID?: string
    search?: string
    page?: number
    contactUUID?: string
    action?: string
  }): void {
    const action = options.action ?? ''

    void router.push({
      path: buildContactsRoutePath({
        storage: options.storage ?? selectedStorage.value,
        groupUUID: options.groupUUID ?? selectedGroupUUID.value,
        search: options.search ?? routeSearch.value,
        page: options.page ?? currentPage.value,
        contactUUID: options.contactUUID ?? '',
        action,
      }),
      replace: isContactsCreationAction(routeState.value.action) && isContactsCreationAction(action),
    })
  }

  function onSearchSubmit(): void {
    navigateToRoute({
      search: searchInput.value,
      page: 1,
      contactUUID: '',
      action: '',
    })
  }

  function onClearSearchClick(): void {
    searchInput.value = ''
    onSearchSubmit()
  }

  function navigateToPage(page: number): void {
    navigateToRoute({
      page,
      contactUUID: '',
      action: '',
    })
  }

  function getRangeAnchorUuid(): string | null {
    if (checkedUuids.value.size === 0 && selectedContactUUID.value !== '') {
      return selectedContactUUID.value
    }

    return lastAnchorUuid.value
  }

  function applyCheckedRange(fromUuid: string, toUuid: string, checked: boolean): void {
    const list = contacts.value
    const fromIndex = list.findIndex((contact) => contact.UUID === fromUuid)
    const toIndex = list.findIndex((contact) => contact.UUID === toUuid)

    if (fromIndex < 0 || toIndex < 0) {
      return
    }

    const start = Math.min(fromIndex, toIndex)
    const end = Math.max(fromIndex, toIndex)
    const next = new Set(checkedUuids.value)

    for (let index = start; index <= end; index += 1) {
      const uuid = list[index]?.UUID

      if (!uuid) {
        continue
      }

      if (checked) {
        next.add(uuid)
      } else {
        next.delete(uuid)
      }
    }

    checkedUuids.value = next
  }

  function toggleCheckedUuid(contactUuid: string): boolean {
    const next = new Set(checkedUuids.value)
    const willCheck = !next.has(contactUuid)

    if (willCheck) {
      next.add(contactUuid)
    } else {
      next.delete(contactUuid)
    }

    checkedUuids.value = next

    return willCheck
  }

  function onContactClick(contactUuid: string, event?: MouseEvent): void {
    if (event?.shiftKey) {
      event.preventDefault?.()

      if (lastAnchorUuid.value === null) {
        lastAnchorUuid.value = contactUuid
      }

      const anchorUuid = getRangeAnchorUuid() ?? contactUuid
      const willCheck = toggleCheckedUuid(contactUuid)

      applyCheckedRange(anchorUuid, contactUuid, willCheck)

      return
    }

    if (event?.ctrlKey || event?.metaKey) {
      event.preventDefault?.()

      lastAnchorUuid.value = contactUuid

      const next = new Set(checkedUuids.value)
      const selectedUuid = selectedContactUUID.value

      if (
        selectedUuid !== '' &&
        !next.has(selectedUuid) &&
        !next.has(contactUuid)
      ) {
        next.add(selectedUuid)
      }

      if (next.has(contactUuid)) {
        next.delete(contactUuid)
      } else {
        next.add(contactUuid)
      }

      checkedUuids.value = next

      return
    }

    const groupUUID = selectedStorage.value === 'group' ? selectedGroupUUID.value : ''

    contactSelectedFromList.value = contactUuid

    navigateToRoute({
      groupUUID,
      contactUUID: contactUuid,
    })
  }

  function setSearchInputElement(element: HTMLInputElement | null): void {
    searchInputElement.value = element
  }

  function focusSearchInput(): void {
    searchInputElement.value?.focus()
  }

  function blurSearchInput(): void {
    searchInputElement.value?.blur()
  }

  function selectFirstContact(): void {
    const firstContact = contacts.value[0]

    if (firstContact) {
      onContactClick(firstContact.UUID)
    }
  }

  function clearContactSelection(): void {
    if (selectedContactUUID.value === '') {
      return
    }

    navigateToRoute({
      contactUUID: '',
      action: '',
    })
    contactSelectedFromList.value = ''
  }

  function moveContactSelection(direction: 'up' | 'down'): void {
    const list = contacts.value

    if (list.length === 0) {
      return
    }

    const currentIndex = list.findIndex((contact) => contact.UUID === selectedContactUUID.value)

    if (direction === 'down') {
      if (currentIndex < 0) {
        const firstContact = list[0]

        if (firstContact) {
          onContactClick(firstContact.UUID)
        }

        return
      }

      const nextContact = list[currentIndex + 1]

      if (nextContact) {
        onContactClick(nextContact.UUID)
      }

      return
    }

    const previousContact = list[currentIndex - 1]

    if (previousContact) {
      onContactClick(previousContact.UUID)
    }
  }

  function onCheckboxClick(contactUuid: string, event: MouseEvent): void {
    event.stopPropagation()

    if (event.shiftKey) {
      if (lastAnchorUuid.value === null) {
        lastAnchorUuid.value = contactUuid
      }

      const anchorUuid = getRangeAnchorUuid() ?? contactUuid
      const willCheck = toggleCheckedUuid(contactUuid)

      applyCheckedRange(anchorUuid, contactUuid, willCheck)

      return
    }

    lastAnchorUuid.value = contactUuid
    toggleCheckedUuid(contactUuid)
  }

  function getCheckedContactUuids(): string[] {
    return [...checkedUuids.value]
  }

  function checkContactUuid(contactUuid: string): void {
    if (contactUuid === '' || checkedUuids.value.has(contactUuid)) {
      return
    }

    const next = new Set(checkedUuids.value)
    next.add(contactUuid)
    checkedUuids.value = next
  }

  function ensureSelectedContactChecked(): void {
    const uuid = selectedContactUUID.value

    if (uuid === '') {
      return
    }

    checkContactUuid(uuid)
  }

  function toggleCheckAllContacts(): void {
    const allSelected = checkAll.value && !checkAllIncomplete.value

    checkAll.value = !allSelected
  }

  function showStorageIndicator(): boolean {
    const storage = selectedStorage.value

    return storage === 'all' || storage === 'group'
  }

  function clearCheckedUuids(): void {
    checkedUuids.value = new Set()
  }

  function setCheckedContactUuids(uuids: string[]): void {
    checkedUuids.value = new Set(uuids)
  }

  function executeSort(nextSortBy: string): void {
    const currentSortBy = sortBy.value !== '' ? sortBy.value : contactsSortBy.value.defaultSortBy

    if (currentSortBy === nextSortBy) {
      const currentOrder =
        sortOrder.value !== '' ? sortOrder.value : contactsSortBy.value.defaultSortOrder

      sortOrder.value = currentOrder === 'Asc' ? 'Desc' : 'Asc'
    } else {
      sortBy.value = nextSortBy
      sortOrder.value = contactsSortBy.value.defaultSortOrder
    }
  }

  const listHasData = computed(() => parsedList.value != null)

  return {
    contacts,
    listCheckedOrSelected,
    contactSelectedFromList,
    listHasData,
    selectedStorage,
    selectedGroupUUID,
    selectedContactUUID,
    sortBy,
    sortOrder,
    activeSortField,
    activeSortOrder,
    isSearch,
    isSearchFocused,
    searchInput,
    checkAll,
    checkAllIncomplete,
    isListLoading,
    isEmptyList,
    visibleInfoEmpty,
    visibleInfoLoading,
    visibleInfoSearchBanner,
    visibleCreateOrImportText,
    visibleDragNDropToGroupText,
    infoCreateOrImport,
    searchText,
    totalCount,
    currentPage,
    contactsPerPage,
    showPagination,
    isOpenPgpEnabled,
    showStorageIndicator,
    setSearchInputElement,
    focusSearchInput,
    blurSearchInput,
    selectFirstContact,
    clearContactSelection,
    moveContactSelection,
    onSearchSubmit,
    onClearSearchClick,
    navigateToPage,
    onContactClick,
    onCheckboxClick,
    getCheckedContactUuids,
    checkContactUuid,
    ensureSelectedContactChecked,
    toggleCheckAllContacts,
    clearCheckedUuids,
    setCheckedContactUuids,
    executeSort,
    navigateToRoute,
    contactsQuery,
  }
}
