import { computed, nextTick, onMounted, ref } from 'vue'

import { useModalInstance } from '@/commons/composables/useModalInstance'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { ModalDismissedError } from '@/commons/store/modal.types'

import { useCreateAddressBookMutation } from '../queries/createAddressBook.mutation'
import { useUpdateAddressBookMutation } from '../queries/updateAddressBook.mutation'

export function useEditAddressBookPopup(props: {
  entityId: number | null
  displayName: string
}) {
  const { resolve, reject, registerEnterHandler } = useModalInstance()
  const createAddressBookMutation = useCreateAddressBookMutation()
  const updateAddressBookMutation = useUpdateAddressBookMutation()
  const { showError, showReport } = useReportPanel()

  const nameInputRef = ref<HTMLInputElement | null>(null)
  const addressBookName = ref(props.displayName)
  const addressBookNameFocused = ref(true)

  const createMode = computed(() => props.entityId == null)
  const isSaving = computed(
    () => createAddressBookMutation.isPending.value || updateAddressBookMutation.isPending.value,
  )

  async function focusNameInput(): Promise<void> {
    await nextTick()
    nameInputRef.value?.focus()
  }

  function cancelPopup(): void {
    if (isSaving.value) {
      return
    }

    reject(new ModalDismissedError())
  }

  async function save(): Promise<void> {
    const trimmedName = addressBookName.value.trim()

    if (trimmedName === '') {
      showError(t('CONTACTSWEBCLIENT/ERROR_ADDRESSBOOK_NAME_EMPTY'))
      addressBookNameFocused.value = true
      await focusNameInput()
      return
    }

    addressBookNameFocused.value = false

    try {
      if (createMode.value) {
        await createAddressBookMutation.mutateAsync({ AddressBookName: trimmedName })
        showReport(t('CONTACTSWEBCLIENT/REPORT_CREATE_ADDRESSBOOK'))
      } else if (props.entityId != null) {
        await updateAddressBookMutation.mutateAsync({
          EntityId: props.entityId,
          AddressBookName: trimmedName,
        })
        showReport(t('CONTACTSWEBCLIENT/REPORT_UPDATE_ADDRESSBOOK'))
      }

      resolve()
    } catch {
      const fallbackError = createMode.value
        ? t('CONTACTSWEBCLIENT/ERROR_CREATE_ADDRESSBOOK')
        : t('CONTACTSWEBCLIENT/ERROR_UPDATE_ADDRESSBOOK')

      showError(fallbackError)
      addressBookNameFocused.value = true
      await focusNameInput()
    }
  }

  onMounted(() => {
    registerEnterHandler(() => {
      void save()
    })
  })

  return {
    nameInputRef,
    addressBookName,
    addressBookNameFocused,
    createMode,
    isSaving,
    cancelPopup,
    save,
  }
}
