import type { Router } from 'vue-router'

import { queryClient } from '@/api-client'
import { prefetchContactsByEmails } from '@/commons/composables/useContactCards'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import {
  buildGetContactSuggestionsApiParams,
  createContactSuggestionsAutocompleteSource,
  parseContactSuggestionsResult,
  type ContactSuggestionItem,
  type ContactSuggestionsParameters,
} from '@/commons/utils/contactSuggestions'
import { postContactsMethod } from '@/features/contacts/utils/contactsApi'
import { parseContactsSettingsFromBootstrap } from '@/features/contacts/utils/parseContactsSettings'
import {
  attachContactVCard as attachContactVCardToCompose,
  sendContactVCard as sendContactVCardToCompose,
} from '@/features/mail-compose/utils/composePublicApi'

import { applyContactCardsToElements } from './contactCardsPublicBridge'

function isTeamContactsAllowed(): boolean {
  return parseContactsSettingsFromBootstrap().storages.some((storage) => storage.Id === 'team')
}

async function getContactSuggestions(
  search: string,
  parameters: ContactSuggestionsParameters = {},
): Promise<ContactSuggestionItem[]> {
  const apiParameters = buildGetContactSuggestionsApiParams(search, parameters)
  const result = await queryClient.fetchQuery({
    queryKey: ['Contacts', 'GetContactSuggestions', apiParameters],
  })

  return parseContactSuggestionsResult(result, parameters)
}

function getContactSuggestionDeleteHandler(): (item: ContactSuggestionItem) => void {
  return (item) => {
    void postContactsMethod('UpdateContact', {
      Contact: {
        UUID: item.id,
        Frequency: -1,
        Storage: item.storage,
      },
    })
  }
}

async function attachContactVCard(
  router: Router,
  uuid: string,
  fileName?: string,
): Promise<boolean> {
  if (window.MailWebclientComposeApi) {
    return window.MailWebclientComposeApi.attachContactVCard(uuid, fileName)
  }

  return attachContactVCardToCompose(router, uuid, { fileName })
}

async function sendContactVCard(
  router: Router,
  uuid: string,
  displayName: string,
  email: string,
): Promise<boolean> {
  if (window.MailWebclientComposeApi) {
    return window.MailWebclientComposeApi.sendContactVCard(uuid, displayName, email)
  }

  return sendContactVCardToCompose(router, uuid, displayName, email)
}

export interface ContactsWebclientApi {
  getContactSuggestions: (
    search: string,
    parameters?: ContactSuggestionsParameters,
  ) => Promise<ContactSuggestionItem[]>
  getSuggestionsAutocompleteCallback: (
    parameters?: ContactSuggestionsParameters,
  ) => ReturnType<typeof createContactSuggestionsAutocompleteSource>
  getSuggestionsAutocompleteDeleteHandler: () => (item: ContactSuggestionItem) => void
  prefetchContactsByEmails: (emails: string[]) => ReturnType<typeof prefetchContactsByEmails>
  applyContactCardsToElements: (elements: Element[]) => Promise<void>
  isTeamContactsAllowed: () => boolean
  attachContactVCard: (uuid: string, fileName?: string) => Promise<boolean>
  sendContactVCard: (uuid: string, displayName: string, email: string) => Promise<boolean>
}

declare global {
  interface Window {
    ContactsWebclientApi?: ContactsWebclientApi
  }
}

let contactsApiRegistered = false

export function isContactsWebclientApiRegistered(): boolean {
  return contactsApiRegistered
}

export function registerContactsWebclientApi(router: Router): void {
  if (!isAppModuleConfigured('contacts')) {
    return
  }

  window.ContactsWebclientApi = {
    getContactSuggestions,
    getSuggestionsAutocompleteCallback: (parameters = {}) =>
      createContactSuggestionsAutocompleteSource(parameters),
    getSuggestionsAutocompleteDeleteHandler: getContactSuggestionDeleteHandler,
    prefetchContactsByEmails: (emails) => prefetchContactsByEmails(queryClient, emails),
    applyContactCardsToElements,
    isTeamContactsAllowed,
    attachContactVCard: (uuid, fileName) => attachContactVCard(router, uuid, fileName),
    sendContactVCard: (uuid, displayName, email) =>
      sendContactVCard(router, uuid, displayName, email),
  }

  contactsApiRegistered = true
}
