import { computed } from 'vue'

import { queryClient } from '@/api-client'
import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'

import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'
import { getUserPublicId } from '@/commons/utils/user'

import EditAddressBookPopup from '../components/modals/EditAddressBookPopup.vue'
import { useDeleteAddressBookMutation } from '../queries/deleteAddressBook.mutation'
import { CONTACTS_STORAGES_QUERY_KEY, useGetContactStoragesQuery } from '../queries/getStorages.query'
import type { ManageableAddressBook } from '../utils/parseManageableAddressBooks'
import {
  filterUserManageableAddressBooks,
  mapContactStoragesToManageableAddressBooks,
} from '../utils/parseManageableAddressBooks'

const MANAGE_ADDRESSBOOKS_TAB_NAME = 'manage-addressbooks'

export function useAddressBooksSettingsForm() {
  const modal = useModal()
  const deleteAddressBookMutation = useDeleteAddressBookMutation()
  const storagesQuery = useGetContactStoragesQuery()

  const loading = computed(() => storagesQuery.isFetching.value)

  const addressBooks = computed((): ManageableAddressBook[] => {
    const storages = storagesQuery.data.value ?? []

    return filterUserManageableAddressBooks(
      mapContactStoragesToManageableAddressBooks(storages),
      getUserPublicId(),
    )
  })

  async function refreshAddressBooks(): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
  }

  async function openEditAddressBookPopup(
    entityId?: number,
    displayName?: string,
  ): Promise<void> {
    try {
      await modal.openModal(
        EditAddressBookPopup,
        {
          entityId: entityId ?? null,
          displayName: displayName ?? '',
        },
        {
          rootClass: ['add_folder', 'popup'],
          closeOnBackdropClick: true,
          closeOnEscape: true,
        },
      )
    } catch {
      // Modal dismissed.
    }
  }

  function addAddressBook(): void {
    void openEditAddressBookPopup()
  }

  function editAddressBook(addressBook: ManageableAddressBook): void {
    void openEditAddressBookPopup(addressBook.EntityId, addressBook.DisplayName)
  }

  async function deleteAddressBook(addressBook: ManageableAddressBook): Promise<void> {
    try {
      await modal.confirm({
        message: t('CONTACTSWEBCLIENT/CONFIRM_DELETE_ADDRESSBOOK', {
          NAME: addressBook.DisplayName,
        }),
      })
    } catch {
      return
    }

    try {
      await deleteAddressBookMutation.mutateAsync({ EntityId: addressBook.EntityId })
    } catch {
      // Error already shown by API wrapper.
    }
  }

  function onShow(): void {
    void refreshAddressBooks()
  }

  useSettingsTabLifecycle(MANAGE_ADDRESSBOOKS_TAB_NAME, {
    onShow,
  })

  return {
    addressBooks,
    loading,
    addAddressBook,
    editAddressBook,
    deleteAddressBook,
  }
}
