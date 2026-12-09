import { computed, ref, watch } from 'vue'

export interface ContactsListNavigationKey {
  storage: string
  groupUUID: string
  search: string
  page: number
}

interface ContactsListQueryLoadingState {
  isFetching: { value: boolean }
  isPlaceholderData: { value: boolean }
  data: { value: unknown }
  navigationKey: { value: ContactsListNavigationKey | null }
}

function serializeNavigationKey(key: ContactsListNavigationKey | null): string {
  if (!key) {
    return ''
  }

  return `${key.storage}|${key.groupUUID}|${key.search}|${key.page}`
}

/**
 * Shows the loading plaque only when the user navigates to another contacts list page.
 * Background refetches keep the current list visible.
 */
export function useContactsListLoading(contactsQuery: ContactsListQueryLoadingState) {
  const isNavigationLoad = ref(false)
  let lastSerializedKey = ''

  watch(
    () => contactsQuery.navigationKey.value,
    (key) => {
      const serialized = serializeNavigationKey(key)

      if (lastSerializedKey !== '' && serialized !== lastSerializedKey) {
        isNavigationLoad.value = true
      }

      lastSerializedKey = serialized
    },
    { immediate: true },
  )

  watch(
    () => contactsQuery.isFetching.value,
    (fetching) => {
      if (!fetching) {
        isNavigationLoad.value = false
      }
    },
  )

  const isListLoading = computed(() => {
    if (!contactsQuery.isFetching.value) {
      return false
    }

    if (contactsQuery.data.value == null) {
      return true
    }

    return isNavigationLoad.value
  })

  const isBackgroundFetching = computed(
    () => contactsQuery.isFetching.value && !isListLoading.value,
  )

  return {
    isListLoading,
    isBackgroundFetching,
  }
}

export function buildContactsListNavigationKey(
  params: {
    storage: string
    groupUUID: string
    search: string
    page: number
  } | null,
): ContactsListNavigationKey | null {
  if (!params) {
    return null
  }

  return {
    storage: params.storage,
    groupUUID: params.groupUUID,
    search: params.search,
    page: params.page,
  }
}
