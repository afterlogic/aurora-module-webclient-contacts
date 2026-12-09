import { computed, ref } from 'vue'

import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'

import { useSettingsTabLifecycle } from '@/features/settings/composables/useSettingsTabLifecycle'

import { useContactsSettings } from './useContactsSettings'
import { useUpdateContactsSettingsMutation } from '../queries/updateContactsSettings.mutation'
import { getAdaptedContactsPerPageList } from '../utils/contactsPerPage'
import { updateContactsPerPageInBootstrap } from '../utils/updateContactsBootstrapSettings'

const CONTACTS_SETTINGS_TAB_NAME = 'contacts'

export function useContactsSettingsForm() {
  const { contactsPerPage: savedContactsPerPage } = useContactsSettings()
  const updateSettingsMutation = useUpdateContactsSettingsMutation()
  const { showReport } = useReportPanel()

  const contactsPerPage = ref(savedContactsPerPage.value)

  const contactsPerPageValues = computed(() =>
    getAdaptedContactsPerPageList(savedContactsPerPage.value),
  )

  const isSaving = computed(() => updateSettingsMutation.isPending.value)

  function revert(): void {
    contactsPerPage.value = savedContactsPerPage.value
  }

  function hasUnsavedChanges(): boolean {
    return contactsPerPage.value !== savedContactsPerPage.value
  }

  function onShow(): void {
    revert()
  }

  async function save(): Promise<void> {
    if (!hasUnsavedChanges()) {
      return
    }

    try {
      await updateSettingsMutation.mutateAsync({
        ContactsPerPage: contactsPerPage.value,
      })

      updateContactsPerPageInBootstrap(contactsPerPage.value)
      showReport(t('COREWEBCLIENT/REPORT_SETTINGS_UPDATE_SUCCESS'))
    } catch {
      // Error already shown by API wrapper.
    }
  }

  useSettingsTabLifecycle(CONTACTS_SETTINGS_TAB_NAME, {
    hasUnsavedChanges,
    revert,
    onShow,
  })

  return {
    contactsPerPage,
    contactsPerPageValues,
    isSaving,
    save,
  }
}
