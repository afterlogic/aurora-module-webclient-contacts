import { computed, reactive, ref, toRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import { queryClient } from '@/api-client'
import { SharedAddressbookAccess } from '@/commons/config/contacts'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { useSettingsStore } from '@/commons/store'
import { consumeNewContactParams } from '@/commons/utils/newContactParams'
import { useImportContactKeyModal } from '@/features/openpgp/composables/useImportContactKeyModal'
import { useOpenPgp } from '@/features/openpgp/composables/useOpenPgp'
import { usePublicPgpKeyView } from '@/features/openpgp/composables/usePublicPgpKeyView'
import { GET_OWN_CONTACT_PUBLIC_KEY_QUERY_KEY } from '@/features/openpgp/queries/getOwnContactPublicKey.query'

import { useContactsRoute } from './useContactsRoute'
import { useContactsStorages } from './useContactsStorages'
import { useCreateFullContactMutation } from '../queries/createContact.mutation'
import { CONTACTS_GROUPS_QUERY_KEY } from '../queries/getGroups.query'
import { useUpdateContactMutation } from '../queries/updateContact.mutation'
import type { ContactDetail } from '../types/contactDetail'
import type { ContactEditorForm } from '../types/contactEditor'
import type { ContactGroupListItem } from '../types/contactGroup'
import { buildContactsRoutePath } from '../utils/buildContactsRoute'
import type { ContactPgpFlags } from '../utils/contactsContactDetailCache'
import {
  applyNewContactParamsToForm,
  buildContactApiPayload,
  canSaveEditorForm,
  contactDetailToEditorForm,
  createEmptyContactEditorForm,
  editorBusinessSectionIsEmpty,
  editorOtherSectionIsEmpty,
  editorPersonalSectionIsEmpty,
  getBirthDaySelectOptions,
  getBirthMonthSelectOptions,
  getBirthYearSelectOptions,
  getEditorAddress,
  getEditorAddressOptions,
  getEditorEmail,
  getEditorEmailOptions,
  getEditorPhone,
  getEditorPhoneOptions,
  resolveCreateContactStorage,
  setEditorAddress,
  setEditorEmail,
  setEditorPhone,
} from '../utils/contactEditorForm'

interface UseContactsContactEditorOptions {
  sourceContact: { value: ContactDetail | null }
  refetchContact: () => Promise<unknown>
  getCurrentPgpFlags?: () => ContactPgpFlags
}

export function useContactsContactEditor(options: UseContactsContactEditorOptions) {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const { showError, showReport } = useReportPanel()
  const { openImportContactKeyModal } = useImportContactKeyModal()
  const { invalidateKeys } = useOpenPgp()
  const { routeState } = useContactsRoute()
  const { storages } = useContactsStorages()

  const createContactMutation = useCreateFullContactMutation()
  const updateContactMutation = useUpdateContactMutation()

  const isEdited = ref(false)
  const extended = ref(false)
  const displayNameFocused = ref(false)
  const personalCollapsed = ref(false)
  const businessCollapsed = ref(false)
  const otherCollapsed = ref(false)
  const groupsCollapsed = ref(false)
  const pgpSettingsCollapsed = ref(false)
  const checkedGroupUuids = ref<Set<string>>(new Set())

  const form = reactive<ContactEditorForm>(createEmptyContactEditorForm())
  const { publicPgpKeyView } = usePublicPgpKeyView(toRef(form, 'PublicPgpKey'))

  const routeAction = computed(() => routeState.value.action)
  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)
  const contactUUID = computed(() => routeState.value.contactUUID)

  const isNew = computed(() => routeAction.value === 'create-contact' || form.UUID === '')

  const isEditorVisible = computed(
    () => routeAction.value === 'create-contact' || isEdited.value,
  )

  const isTeamStorageSelected = computed(() => selectedStorage.value === 'team')

  const isSelectedAddressbookSharedForReading = computed(() => {
    const addressBook = storages.value.find((storage) => storage.Id === selectedStorage.value)

    return (
      addressBook?.Shared === true && addressBook.Access === SharedAddressbookAccess.Read
    )
  })

  const isEnableCreateContact = computed(
    () => !isTeamStorageSelected.value && !isSelectedAddressbookSharedForReading.value,
  )

  const isEnableEditContact = computed(() => {
    const contact = options.sourceContact.value

    if (!contact || contact.ReadOnly) {
      return false
    }

    return !isSelectedAddressbookSharedForReading.value
  })

  const isSaving = computed(
    () => createContactMutation.isPending.value || updateContactMutation.isPending.value,
  )

  const email = computed({
    get: () => getEditorEmail(form),
    set: (value: string) => setEditorEmail(form, value),
  })

  const phone = computed({
    get: () => getEditorPhone(form),
    set: (value: string) => setEditorPhone(form, value),
  })

  const address = computed({
    get: () => getEditorAddress(form),
    set: (value: string) => setEditorAddress(form, value),
  })

  const emails = computed(() => getEditorEmailOptions(form))
  const phones = computed(() => getEditorPhoneOptions(form))
  const addresses = computed(() => getEditorAddressOptions(form))

  const birthMonthSelect = computed(() => getBirthMonthSelectOptions())
  const birthDaySelect = computed(() =>
    getBirthDaySelectOptions(form.OtherBirthMonth, form.OtherBirthYear),
  )
  const birthYearSelect = computed(() => getBirthYearSelectOptions())

  const showGroupsSection = computed(() => !form.IsTeam)
  const isOpenPgpEnabled = computed(() => settingsStore.isClientModuleAvailable('OpenPgpWebclient'))
  const isOpenPgpInMailEnabled = computed(
    () => settingsStore.openPgpModuleSettings.enableOpenPgpInMail,
  )
  const showEncryptSignFlags = computed(
    () => isOpenPgpInMailEnabled.value && publicPgpKeyView.value !== '',
  )
  const contactEmail = computed(() => getEditorEmail(form))

  const isSavingAllowed = computed(() => {
    if (form.ReadOnly || isSelectedAddressbookSharedForReading.value) {
      return false
    }

    if (isNew.value) {
      return isEnableCreateContact.value
    }

    return true
  })

  watch(extended, (value) => {
    if (!value) {
      return
    }

    personalCollapsed.value = !editorPersonalSectionIsEmpty(form)
    businessCollapsed.value = !editorBusinessSectionIsEmpty(form)
    otherCollapsed.value = !editorOtherSectionIsEmpty(form)
    groupsCollapsed.value = checkedGroupUuids.value.size === 0
    pgpSettingsCollapsed.value = form.PublicPgpKey !== ''
  })

  watch(
    () => form.OtherBirthMonth,
    () => {
      const maxDay = getBirthDaySelectOptions(form.OtherBirthMonth, form.OtherBirthYear).length - 1

      if (form.OtherBirthDay > maxDay) {
        form.OtherBirthDay = 0
      }
    },
  )

  watch(
    () => form.OtherBirthYear,
    () => {
      const maxDay = getBirthDaySelectOptions(form.OtherBirthMonth, form.OtherBirthYear).length - 1

      if (form.OtherBirthDay > maxDay) {
        form.OtherBirthDay = 0
      }
    },
  )

  watch(
    routeAction,
    (action) => {
      if (action === 'create-contact') {
        startNewContact()
        return
      }

      if (!isEdited.value) {
        resetEditorState()
      }
    },
    { immediate: true },
  )

  watch(contactUUID, () => {
    if (isEdited.value && routeAction.value !== 'create-contact') {
      isEdited.value = false
      resetEditorState()
    }
  })

  function resetEditorState(): void {
    Object.assign(form, createEmptyContactEditorForm())
    isEdited.value = false
    extended.value = false
    displayNameFocused.value = false
    personalCollapsed.value = false
    businessCollapsed.value = false
    otherCollapsed.value = false
    groupsCollapsed.value = false
    pgpSettingsCollapsed.value = false
    checkedGroupUuids.value = new Set()
  }

  function applyGroupMembershipToForm(): void {
    const nextChecked = new Set<string>()

    if (selectedStorage.value === 'group' && selectedGroupUUID.value !== '') {
      nextChecked.add(selectedGroupUUID.value)
    }

    checkedGroupUuids.value = nextChecked
    form.GroupUUIDs = [...nextChecked]
  }

  function syncFormGroupUuidsFromCheckboxes(): void {
    form.GroupUUIDs = [...checkedGroupUuids.value]
  }

  function startNewContact(): void {
    if (!isEnableCreateContact.value) {
      return
    }

    resetEditorState()
    isEdited.value = true
    form.Storage = resolveCreateContactStorage(selectedStorage.value)
    applyGroupMembershipToForm()

    const newContactParams = consumeNewContactParams()

    if (newContactParams) {
      applyNewContactParamsToForm(form, newContactParams)
      extended.value = true
    }

    displayNameFocused.value = true
  }

  function startEditContact(): void {
    const contact = options.sourceContact.value

    if (!contact || !isEnableEditContact.value) {
      return
    }

    const pgpFlags = options.getCurrentPgpFlags?.()

    Object.assign(form, contactDetailToEditorForm(contact))

    if (pgpFlags) {
      form.PgpEncryptMessages = pgpFlags.PgpEncryptMessages
      form.PgpSignMessages = pgpFlags.PgpSignMessages
    }

    checkedGroupUuids.value = new Set(contact.GroupUUIDs)
    isEdited.value = true
    // Legacy EditContactView: edited(true) keeps extented(false) — compact form by default.
    extended.value = false
    pgpSettingsCollapsed.value = contact.PublicPgpKey !== ''
    displayNameFocused.value = false
  }

  function isGroupChecked(groupUUID: string): boolean {
    return checkedGroupUuids.value.has(groupUUID)
  }

  function toggleGroupChecked(groupUUID: string, checked: boolean): void {
    const next = new Set(checkedGroupUuids.value)

    if (checked) {
      next.add(groupUUID)
    } else {
      next.delete(groupUUID)
    }

    checkedGroupUuids.value = next
    syncFormGroupUuidsFromCheckboxes()
  }

  async function invalidateContactsQueries(): Promise<void> {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContact'] }),
      queryClient.invalidateQueries({ queryKey: CONTACTS_GROUPS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: GET_OWN_CONTACT_PUBLIC_KEY_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ['OpenPgpWebclient', 'GetPublicKeysFromContacts'] }),
      queryClient.invalidateQueries({ queryKey: ['OpenPgpWebclient', 'GetPublicKeysByCountactUUIDs'] }),
    ])
    invalidateKeys()
  }

  async function addPublicPgpKey(): Promise<void> {
    if (!isOpenPgpEnabled.value) {
      return
    }

    const armor = await openImportContactKeyModal({
      contactEmail: contactEmail.value,
      contactUUID: form.UUID,
    })

    if (!armor) {
      return
    }

    form.PublicPgpKey = armor

    if (form.UUID !== '') {
      await invalidateContactsQueries()
    }
  }

  function removePublicPgpKey(): void {
    form.PublicPgpKey = ''
    void invalidateContactsQueries()
  }

  async function save(): Promise<void> {
    if (!isSavingAllowed.value || isSaving.value) {
      return
    }

    syncFormGroupUuidsFromCheckboxes()

    if (!canSaveEditorForm(form)) {
      showError(t('CONTACTSWEBCLIENT/ERROR_EMAIL_OR_NAME_BLANK'))
      return
    }

    const payload = buildContactApiPayload(form)

    try {
      if (isNew.value) {
        payload.Storage = resolveCreateContactStorage(selectedStorage.value)
        const result = await createContactMutation.mutateAsync(payload)

        await invalidateContactsQueries()
        isEdited.value = false

        await router.push(
          buildContactsRoutePath({
            storage: selectedStorage.value,
            groupUUID: selectedGroupUUID.value,
            search: routeState.value.search,
            page: routeState.value.page,
            contactUUID: result.UUID,
            action: '',
          }),
        )

        showReport(t('CONTACTSWEBCLIENT/REPORT_CONTACT_SUCCESSFULLY_ADDED'))
        return
      }

      await updateContactMutation.mutateAsync(payload)
      await invalidateContactsQueries()
      isEdited.value = false
      extended.value = false
      await options.refetchContact()
      showReport(t('CONTACTSWEBCLIENT/REPORT_CONTACT_SUCCESSFULLY_UPDATED'))
    } catch {
      // API errors are handled inside mutations.
    }
  }

  async function cancel(): Promise<void> {
    if (isSaving.value) {
      return
    }

    if (isNew.value) {
      resetEditorState()
      router.back()
      return
    }

    if (isEdited.value) {
      isEdited.value = false
      extended.value = false
      resetEditorState()
      await options.refetchContact()
    }
  }

  function bindGroupCheckbox(group: ContactGroupListItem): {
    checked: boolean
    onChange: (event: Event) => void
  } {
    return {
      checked: isGroupChecked(group.UUID),
      onChange: (event: Event) => {
        const target = event.target as HTMLInputElement | null
        toggleGroupChecked(group.UUID, target?.checked === true)
      },
    }
  }

  return {
    isEditorVisible,
    isNew,
    isEdited,
    isSaving,
    isSavingAllowed,
    isEnableCreateContact,
    isEnableEditContact,
    isSelectedAddressbookSharedForReading,
    extended,
    displayNameFocused,
    personalCollapsed,
    businessCollapsed,
    otherCollapsed,
    groupsCollapsed,
    pgpSettingsCollapsed,
    form,
    email,
    phone,
    address,
    emails,
    phones,
    addresses,
    birthMonthSelect,
    birthDaySelect,
    birthYearSelect,
    showGroupsSection,
    isOpenPgpEnabled,
    showEncryptSignFlags,
    publicPgpKeyView,
    contactEmail,
    startEditContact,
    addPublicPgpKey,
    removePublicPgpKey,
    save,
    cancel,
    bindGroupCheckbox,
  }
}
