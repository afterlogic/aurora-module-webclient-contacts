import { computed } from 'vue'

import { useContactsSettings } from './useContactsSettings'
import { useGetContactStoragesQuery } from '../queries/getStorages.query'
import { mergeContactsStorages } from '../utils/parseContactsSettings'

const RESERVED_ADDRESS_BOOK_IDS = new Set(['personal', 'team', 'shared'])

export function useContactsStorages() {
  const { storages: bootstrapStorages, addressBooks: bootstrapAddressBooks } = useContactsSettings()
  const storagesQuery = useGetContactStoragesQuery()

  const apiStorages = computed(() => storagesQuery.data.value ?? [])

  const addressBooksFromApi = computed(() => {
    if (apiStorages.value.length > 0) {
      return apiStorages.value
    }

    return bootstrapAddressBooks.value
  })

  const storages = computed(() => {
    if (apiStorages.value.length > 0) {
      return mergeContactsStorages(bootstrapStorages.value, apiStorages.value)
    }

    return bootstrapStorages.value
  })

  const customAddressBooks = computed(() =>
    addressBooksFromApi.value.filter(
      (addressBook) =>
        !RESERVED_ADDRESS_BOOK_IDS.has(addressBook.Id) && addressBook.Display !== false,
    ),
  )

  function checkStorageExists(storageId: string): boolean {
    return storages.value.some((storage) => storage.Id === storageId)
  }

  function getStorageDisplayName(storageId: string): string {
    const storage = storages.value.find((entry) => entry.Id === storageId)

    return storage?.DisplayName ?? 'contacts'
  }

  return {
    storages,
    addressBooksFromApi,
    customAddressBooks,
    checkStorageExists,
    getStorageDisplayName,
    storagesQuery,
  }
}
