import { computed, ref } from 'vue'

import { queryClient } from '@/api-client'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'

import { SharedAddressbookAccess } from '@/commons/config/contacts'
import { injectContactsListPanel } from './contactsListPanelContext'
import { useContactsRoute } from './useContactsRoute'
import { useContactsSettings } from './useContactsSettings'
import { useContactsStorages } from './useContactsStorages'
import { useImportContactsMutation } from '../queries/importContacts.mutation'
import { CONTACTS_GROUPS_QUERY_KEY } from '../queries/getGroups.query'
import { getFormatDependentText } from '../utils/getFormatDependentText'
import {
  buildImportAcceptAttribute,
  isAllowedImportFileExtension,
} from '../utils/validateImportFileExtension'

const INCORRECT_FILE_EXTENSION_ERROR_CODE = 811

export function useContactsImport() {
  const { showError, showReport } = useReportPanel()
  const { settings, importContactsLink } = useContactsSettings()
  const { routeState } = useContactsRoute()
  const { addressBooksFromApi } = useContactsStorages()
  const listPanel = injectContactsListPanel()

  const importMutation = useImportContactsMutation()
  const fileInputRef = ref<HTMLInputElement | null>(null)

  const routeAction = computed(() => routeState.value.action)
  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)

  const isImportVisible = computed(() => routeAction.value === 'import')
  const importing = computed(() => importMutation.isPending.value)

  const extensionInfo = computed(() =>
    getFormatDependentText('INFO_IMPORT_CONTACTS', settings.value.importExportFormats),
  )

  const acceptFormats = computed(() =>
    buildImportAcceptAttribute(settings.value.importExportFormats),
  )

  const selectedAddressBook = computed(() =>
    addressBooksFromApi.value.find((addressBook) => addressBook.Id === selectedStorage.value) ??
    null,
  )

  const isAddressBookSelected = computed(() => selectedAddressBook.value != null)

  // Import panel (CImportView): address book id or force personal.
  const importPanelStorage = computed(() =>
    isAddressBookSelected.value ? selectedStorage.value : 'personal',
  )

  const isTeamStorageSelected = computed(() => selectedStorage.value === 'team')

  const isSelectedAddressbookSharedForReading = computed(() => {
    const addressBook = selectedAddressBook.value

    return (
      addressBook != null &&
      addressBook.Shared === true &&
      addressBook.Access === SharedAddressbookAccess.Read
    )
  })

  const isImportAllowed = computed(
    () => !isTeamStorageSelected.value && !isSelectedAddressbookSharedForReading.value,
  )

  const dragActive = ref(false)
  let fileDragDepth = 0

  function isFileDragEvent(event: DragEvent): boolean {
    return event.dataTransfer?.types.includes('Files') ?? false
  }

  function onFileDragEnter(event: DragEvent): void {
    if (!isImportAllowed.value || !isFileDragEvent(event)) {
      return
    }

    event.preventDefault()
    fileDragDepth += 1
    dragActive.value = true
  }

  function onFileDragLeave(event: DragEvent): void {
    if (!isFileDragEvent(event)) {
      return
    }

    fileDragDepth = Math.max(0, fileDragDepth - 1)

    if (fileDragDepth === 0) {
      dragActive.value = false
    }
  }

  function onFileDragOver(event: DragEvent): void {
    if (!isImportAllowed.value || !isFileDragEvent(event)) {
      return
    }

    event.preventDefault()
  }

  function onFileDrop(event: DragEvent): void {
    fileDragDepth = 0
    dragActive.value = false

    if (!isImportAllowed.value || !isFileDragEvent(event)) {
      return
    }

    event.preventDefault()

    const file = event.dataTransfer?.files?.[0]

    if (!file) {
      return
    }

    // Legacy list DnD uploader sends selectedStorage() as-is (e.g. group/all).
    void executeImport(file, selectedStorage.value)
  }

  async function refreshContactsAndGroups(): Promise<void> {
    await Promise.all([
      listPanel.contactsQuery.refetch(),
      queryClient.invalidateQueries({ queryKey: CONTACTS_GROUPS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetStorages'] }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] }),
    ])
  }

  function onImportButtonClick(): void {
    if (importing.value) {
      return
    }

    fileInputRef.value?.click()
  }

  function onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    input.value = ''

    if (!file) {
      return
    }

    void executeImport(file)
  }

  async function executeImport(file: File, storage?: string): Promise<void> {
    if (!isAllowedImportFileExtension(file.name, settings.value.importExportFormats)) {
      showError(getFormatDependentText('ERROR_FILE_EXTENSION', settings.value.importExportFormats))
      return
    }

    try {
      const result = await importMutation.mutateAsync({
        file,
        GroupUUID: selectedGroupUUID.value,
        Storage: storage ?? importPanelStorage.value,
      })

      if (result.ImportedCount > 0) {
        showReport(
          t(
            'CONTACTSWEBCLIENT/REPORT_CONTACTS_IMPORTED_PLURAL',
            { NUM: String(result.ImportedCount) },
            undefined,
            result.ImportedCount,
          ),
        )
      } else {
        showError(t('CONTACTSWEBCLIENT/ERROR_IMPORT_NO_CONTACT'))
      }
    } catch (error) {
      const errorCode =
        error && typeof error === 'object' && 'errorCode' in error
          ? Number((error as { errorCode?: number }).errorCode)
          : undefined

      if (errorCode === INCORRECT_FILE_EXTENSION_ERROR_CODE) {
        showError(
          getFormatDependentText('ERROR_FILE_EXTENSION', settings.value.importExportFormats),
        )
      } else if (!(error instanceof Error && error.message === 'Contacts import request failed')) {
        showError(t('COREWEBCLIENT/ERROR_UPLOAD_FILE'))
      }
    }

    // Legacy CContactsView.onImportComplete always refreshes and keeps the import screen open.
    await refreshContactsAndGroups()
  }

  return {
    isImportVisible,
    isImportAllowed,
    importing,
    dragActive,
    extensionInfo,
    importContactsLink,
    acceptFormats,
    fileInputRef,
    onImportButtonClick,
    onFileInputChange,
    onFileDragEnter,
    onFileDragLeave,
    onFileDragOver,
    onFileDrop,
    executeImport,
  }
}
