import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { queryClient } from '@/api-client'
import { SharedAddressbookAccess } from '@/commons/config/contacts'
import { useReportPanel } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { useSettingsStore } from '@/commons/store'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { formatFullEmail } from '@/commons/utils/parseContact'
import { useOpenPgp } from '@/features/openpgp/composables/useOpenPgp'
import { usePublicPgpKeyView } from '@/features/openpgp/composables/usePublicPgpKeyView'
import { useUpdateContactPublicKeyFlagsMutation } from '@/features/openpgp/queries/updateContactPublicKeyFlags.mutation'
import { GET_OWN_CONTACT_PUBLIC_KEY_QUERY_KEY } from '@/features/openpgp/queries/getOwnContactPublicKey.query'
import {
  composeMessageToAddresses,
  sendContactVCard,
} from '@/features/mail-compose/utils/composePublicApi'

import { useContactsRoute } from './useContactsRoute'
import { useContactsSettings } from './useContactsSettings'
import { useContactsStorages } from './useContactsStorages'
import { useGetContactGroupsQuery } from '../queries/getGroups.query'
import { useGetContactQuery } from '../queries/getContact.query'
import { buildContactsRoutePath } from '../utils/buildContactsRoute'
import { navigateToInboxEmailSearch } from '../utils/navigateToInboxEmailSearch'
import { patchContactPgpFlagsInQueryCache } from '../utils/contactsContactDetailCache'
import {
  contactBusinessIsEmpty,
  contactHasEmails,
  contactOtherIsEmpty,
  contactPersonalIsEmpty,
  getContactEmailsString,
  isExternalLink,
} from '../utils/parseContactDetail'

const VIEWER_ACTIONS = new Set(['create-contact', 'import', 'create-group'])

export function useContactsViewer() {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const { showError, showReport } = useReportPanel()
  const { invalidateKeys } = useOpenPgp()
  const updatePublicKeyFlagsMutation = useUpdateContactPublicKeyFlagsMutation()
  const { settings } = useContactsSettings()
  const { routeState } = useContactsRoute()
  const { storages } = useContactsStorages()
  const groupsQuery = useGetContactGroupsQuery()

  const publicPgpKey = ref('')
  const pgpEncryptMessages = ref(false)
  const pgpSignMessages = ref(false)
  const { publicPgpKeyView } = usePublicPgpKeyView(publicPgpKey)

  const contactUUID = computed(() => routeState.value.contactUUID)
  const routeAction = computed(() => routeState.value.action)

  const isViewerVisible = computed(
    () => contactUUID.value !== '' && !VIEWER_ACTIONS.has(routeAction.value),
  )

  const isSelectedAddressbookSharedForReading = computed(() => {
    const addressBook = storages.value.find(
      (storage) => storage.Id === routeState.value.storage,
    )

    return (
      addressBook?.Shared === true && addressBook.Access === SharedAddressbookAccess.Read
    )
  })

  const allowEditContact = computed(() => {
    const contactValue = contact.value

    if (!contactValue || contactValue.ReadOnly) {
      return false
    }

    return !isSelectedAddressbookSharedForReading.value
  })

  const allowComposeMessageToAddresses = computed(() => isAppModuleConfigured('mail'))
  const allowSearchMessagesInInbox = computed(() => isAppModuleConfigured('mail'))
  const allowSendThisContact = computed(() => settings.value.saveVcfServerModuleName !== '')
  const isOpenPgpEnabled = computed(() => settingsStore.isClientModuleAvailable('OpenPgpWebclient'))
  const isOpenPgpInMailEnabled = computed(
    () => settingsStore.openPgpModuleSettings.enableOpenPgpInMail,
  )

  const contactQueryParams = computed(() => {
    if (!isViewerVisible.value) {
      return null
    }

    const uuid = contactUUID.value

    if (uuid === '') {
      return null
    }

    return { UUID: uuid }
  })

  const contactQuery = useGetContactQuery(contactQueryParams)

  const contact = computed(() => contactQuery.data.value ?? null)
  const isContactLoading = computed(
    () =>
      isViewerVisible.value &&
      contact.value == null &&
      (contactQuery.isFetching.value || contactQuery.isPending.value),
  )
  const isContactError = computed(() => contactQuery.isError.value)

  const fullEmail = computed(() =>
    contact.value ? formatFullEmail(contact.value.DisplayName, contact.value.Email) : '',
  )

  const hasEmails = computed(() => (contact.value ? contactHasEmails(contact.value) : false))

  const contactEmailsString = computed(() =>
    contact.value ? getContactEmailsString(contact.value) : '',
  )

  const personalIsEmpty = computed(() =>
    contact.value ? contactPersonalIsEmpty(contact.value) : true,
  )

  const businessIsEmpty = computed(() =>
    contact.value ? contactBusinessIsEmpty(contact.value) : true,
  )

  const otherIsEmpty = computed(() => (contact.value ? contactOtherIsEmpty(contact.value) : true))

  const isSavingPgpFlags = computed(() => updatePublicKeyFlagsMutation.isPending.value)

  const pgpSettingsEmpty = computed(() => publicPgpKey.value === '')

  const showEncryptSignFlags = computed(
    () => isOpenPgpInMailEnabled.value && publicPgpKeyView.value !== '',
  )

  const groupsInContactView = computed(() => {
    const contactValue = contact.value

    if (!contactValue || contactValue.GroupUUIDs.length === 0) {
      return []
    }

    const groupUUIDs = new Set(contactValue.GroupUUIDs)

    return (groupsQuery.data.value ?? []).filter((group) => groupUUIDs.has(group.UUID))
  })

  const viewerPanelClass = computed(() =>
    contact.value ? `contact_${contact.value.Storage}` : '',
  )

  watch(
    contactUUID,
    (uuid) => {
      if (uuid === '') {
        publicPgpKey.value = ''
        pgpEncryptMessages.value = false
        pgpSignMessages.value = false
      }
    },
    { immediate: true },
  )

  watch(
    () => contact.value,
    (contactValue) => {
      if (!contactValue) {
        publicPgpKey.value = ''
        pgpEncryptMessages.value = false
        pgpSignMessages.value = false
        return
      }

      publicPgpKey.value = contactValue.PublicPgpKey
      pgpEncryptMessages.value = contactValue.PgpEncryptMessages
      pgpSignMessages.value = contactValue.PgpSignMessages
    },
    { immediate: true },
  )

  async function invalidateContactsQueries(): Promise<void> {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] }),
      queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContact'] }),
      queryClient.invalidateQueries({ queryKey: GET_OWN_CONTACT_PUBLIC_KEY_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ['OpenPgpWebclient', 'GetPublicKeysFromContacts'] }),
      queryClient.invalidateQueries({ queryKey: ['OpenPgpWebclient', 'GetPublicKeysByCountactUUIDs'] }),
    ])
    invalidateKeys()
  }

  async function removePublicPgpKey(): Promise<void> {
    publicPgpKey.value = ''
    pgpEncryptMessages.value = false
    pgpSignMessages.value = false
    await invalidateContactsQueries()
    await refetchContact()
  }

  async function saveEncryptSignFlags(): Promise<void> {
    const contactValue = contact.value

    if (!contactValue || isSavingPgpFlags.value) {
      return
    }

    try {
      const pgpFlags = {
        PgpEncryptMessages: pgpEncryptMessages.value,
        PgpSignMessages: pgpSignMessages.value,
      }

      await updatePublicKeyFlagsMutation.mutateAsync({
        UUID: contactValue.UUID,
        ...pgpFlags,
      })

      patchContactPgpFlagsInQueryCache(queryClient, {
        UUID: contactValue.UUID,
        storage: contactValue.Storage,
        ...pgpFlags,
      })
      await invalidateContactsQueries()
      await refetchContact()
      showReport(t('CONTACTSWEBCLIENT/REPORT_PGP_SETTINGS_SAVED'))
    } catch {
      showError(t('CONTACTSWEBCLIENT/ERROR_SAVE_PGP_SETTINGS'))
    }
  }

  async function refetchContact(): Promise<void> {
    await contactQuery.refetch()
  }

  async function onEmailToContactClick(): Promise<void> {
    if (!allowComposeMessageToAddresses.value || fullEmail.value === '') {
      return
    }

    await composeMessageToAddresses(router, fullEmail.value)
  }

  async function onSendThisContactClick(): Promise<void> {
    const contactValue = contact.value

    if (!contactValue || !allowSendThisContact.value || !allowComposeMessageToAddresses.value) {
      return
    }

    await sendContactVCard(
      router,
      contactValue.UUID,
      contactValue.DisplayName,
      contactValue.Email,
    )
  }

  function onViewGroupClick(groupUUID: string): void {
    void router.push(
      buildContactsRoutePath({
        storage: 'group',
        groupUUID,
        search: '',
        page: 1,
        contactUUID: '',
        action: '',
      }),
    )
  }

  function searchMessagesInInbox(): void {
    const contactValue = contact.value

    if (!contactValue || !allowSearchMessagesInInbox.value) {
      return
    }

    navigateToInboxEmailSearch(
      router,
      settingsStore.get('Mail.Accounts'),
      getContactEmailsString(contactValue),
    )
  }

  return {
    isViewerVisible,
    contact,
    isContactLoading,
    isContactError,
    fullEmail,
    hasEmails,
    personalIsEmpty,
    businessIsEmpty,
    otherIsEmpty,
    pgpSettingsEmpty,
    publicPgpKey,
    publicPgpKeyView,
    pgpEncryptMessages,
    pgpSignMessages,
    getCurrentPgpFlags: () => ({
      PgpEncryptMessages: pgpEncryptMessages.value,
      PgpSignMessages: pgpSignMessages.value,
    }),
    showEncryptSignFlags,
    isSavingPgpFlags,
    groupsInContactView,
    viewerPanelClass,
    allowComposeMessageToAddresses,
    allowSearchMessagesInInbox,
    allowSendThisContact,
    isOpenPgpEnabled,
    isExternalLink,
    allowEditContact,
    isSelectedAddressbookSharedForReading,
    refetchContact,
    removePublicPgpKey,
    saveEncryptSignFlags,
    onEmailToContactClick,
    onSendThisContactClick,
    onViewGroupClick,
    searchMessagesInInbox,
    contactEmailsString,
  }
}
