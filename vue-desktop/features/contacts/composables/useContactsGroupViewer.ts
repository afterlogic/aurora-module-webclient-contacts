import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { formatFullEmail } from '@/commons/utils/parseContact'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import {
  composeMessageToAddresses,
} from '@/features/mail-compose/utils/composePublicApi'
import { useSettingsStore } from '@/commons/store'

import { useContactsRoute } from './useContactsRoute'
import { useContactsSettings } from './useContactsSettings'
import { useDeleteGroupMutation } from '../queries/deleteGroup.mutation'
import { CONTACTS_GROUPS_QUERY_KEY, useGetContactGroupsQuery } from '../queries/getGroups.query'
import { useGetGroupQuery } from '../queries/getGroup.query'
import type { ContactGroupDetail } from '../types/contactGroupDetail'
import type { ContactListItemView } from '../types/contactListItem'
import { buildContactsRoutePath } from '../utils/buildContactsRoute'
import { navigateToInboxEmailSearch } from '../utils/navigateToInboxEmailSearch'
import { parseContactsListResponse } from '../utils/parseContactList'
import { getDefaultContactsSortParams } from '../utils/resolveContactsSort'
import { queryClient } from '@/api-client'

const GROUP_VIEWER_ACTIONS = new Set(['create-group', 'create-contact', 'import'])

interface UseContactsGroupViewerOptions {
  contacts: { value: ContactListItemView[] }
  isEmptyList: { value: boolean }
}

function buildGroupFromListItem(
  listItem: { UUID: string; Name: string; IsOrganization: boolean },
): ContactGroupDetail {
  return {
    UUID: listItem.UUID,
    Name: listItem.Name,
    IsOrganization: listItem.IsOrganization,
    Email: '',
    Company: '',
    Country: '',
    State: '',
    City: '',
    Street: '',
    Zip: '',
    Phone: '',
    Fax: '',
    Web: '',
  }
}

export function useContactsGroupViewer(options: UseContactsGroupViewerOptions) {
  const router = useRouter()
  const settingsStore = useSettingsStore()
  const { routeState } = useContactsRoute()
  const { defaultStorage, contactsSortBy } = useContactsSettings()
  const groupsQuery = useGetContactGroupsQuery()
  const deleteGroupMutation = useDeleteGroupMutation()

  const pendingGroupUUID = ref('')

  const selectedStorage = computed(() => routeState.value.storage)
  const selectedGroupUUID = computed(() => routeState.value.groupUUID)
  const contactUUID = computed(() => routeState.value.contactUUID)
  const routeAction = computed(() => routeState.value.action)

  const isGroupViewerVisible = computed(
    () =>
      selectedStorage.value === 'group' &&
      selectedGroupUUID.value !== '' &&
      contactUUID.value === '' &&
      !GROUP_VIEWER_ACTIONS.has(routeAction.value),
  )

  const listGroup = computed(() => {
    const uuid = selectedGroupUUID.value

    if (uuid === '') {
      return null
    }

    return (groupsQuery.data.value ?? []).find((group) => group.UUID === uuid) ?? null
  })

  const shouldFetchOrganizationDetails = computed(
    () => isGroupViewerVisible.value && listGroup.value?.IsOrganization === true,
  )

  const groupDetailQueryParams = computed(() => {
    const uuid = selectedGroupUUID.value

    if (!shouldFetchOrganizationDetails.value || uuid === '') {
      return null
    }

    return { UUID: uuid }
  })

  const groupDetailQuery = useGetGroupQuery(groupDetailQueryParams)

  const group = computed((): ContactGroupDetail | null => {
    if (!isGroupViewerVisible.value) {
      return null
    }

    const listItem = listGroup.value

    if (!listItem) {
      return null
    }

    if (!listItem.IsOrganization) {
      return buildGroupFromListItem(listItem)
    }

    const detail = groupDetailQuery.data.value

    if (detail) {
      return detail
    }

    return buildGroupFromListItem(listItem)
  })

  const allowComposeMessageToAddresses = computed(() => isAppModuleConfigured('mail'))
  const allowSearchMessagesInInbox = computed(() => isAppModuleConfigured('mail'))
  const isEmptyList = computed(() => options.isEmptyList.value)

  const groupEmails = computed(() => {
    if (!isGroupViewerVisible.value) {
      return []
    }

    const emails = new Set<string>()

    for (const contact of options.contacts.value) {
      const email = contact.Email.trim()

      if (email !== '') {
        emails.add(email)
      }
    }

    return [...emails]
  })

  watch(
    [selectedGroupUUID, groupsQuery.data],
    ([uuid]) => {
      if (!isGroupViewerVisible.value || uuid === '') {
        pendingGroupUUID.value = ''
        return
      }

      if (!listGroup.value && groupsQuery.isFetching.value) {
        pendingGroupUUID.value = uuid
      }
    },
    { immediate: true },
  )

  watch(
    () => groupsQuery.data.value,
    (groups) => {
      const uuid = pendingGroupUUID.value

      if (uuid === '' || !groups) {
        return
      }

      const found = groups.some((group) => group.UUID === uuid)

      if (!found && !groupsQuery.isFetching.value) {
        pendingGroupUUID.value = ''
        void router.replace(
          buildContactsRoutePath({
            storage: defaultStorage.value,
            groupUUID: '',
            search: '',
            page: 1,
          }),
        )
        return
      }

      if (found) {
        pendingGroupUUID.value = ''
      }
    },
  )

  async function refetchGroup(): Promise<void> {
    if (shouldFetchOrganizationDetails.value) {
      await groupDetailQuery.refetch()
    }
  }

  async function onEmailToGroupClick(): Promise<void> {
    await mailGroup()
  }

  async function mailGroup(): Promise<void> {
    const groupValue = group.value

    if (!allowComposeMessageToAddresses.value || !groupValue || groupValue.UUID === '') {
      return
    }

    const sort = getDefaultContactsSortParams(contactsSortBy.value)
    const result = await queryClient.fetchQuery({
      queryKey: [
        'Contacts',
        'GetContacts',
        {
          Storage: 'all',
          Offset: 0,
          Limit: 200,
          SortField: sort.SortField,
          SortOrder: sort.SortOrder,
          Search: '',
          GroupUUID: groupValue.UUID,
        },
      ],
    })

    const parsed = parseContactsListResponse(result)
    const emails = parsed.list
      .map((contact) =>
        contact.Email !== '' ? formatFullEmail(contact.Name, contact.Email) : '',
      )
      .filter((email) => email !== '')

    const emailList = [...new Set(emails)].join(', ')

    if (emailList === '') {
      return
    }

    await composeMessageToAddresses(router, emailList)
  }

  function searchMessagesInInbox(): void {
    if (!allowSearchMessagesInInbox.value || groupEmails.value.length === 0) {
      return
    }

    navigateToInboxEmailSearch(
      router,
      settingsStore.get('Mail.Accounts'),
      groupEmails.value.join(','),
    )
  }

  async function onDeleteGroupClick(): Promise<void> {
    const groupValue = group.value

    if (!groupValue || groupValue.UUID === '') {
      return
    }

    try {
      await deleteGroupMutation.mutateAsync({ UUID: groupValue.UUID })
      await queryClient.invalidateQueries({ queryKey: CONTACTS_GROUPS_QUERY_KEY })
      await queryClient.invalidateQueries({ queryKey: ['Contacts', 'GetContacts'] })

      void router.push(
        buildContactsRoutePath({
          storage: defaultStorage.value,
          groupUUID: '',
          search: '',
          page: 1,
        }),
      )
    } catch {
      // API errors are handled inside mutations.
    }
  }

  return {
    isGroupViewerVisible,
    group,
    allowComposeMessageToAddresses,
    allowSearchMessagesInInbox,
    isEmptyList,
    groupEmails,
    onEmailToGroupClick,
    onDeleteGroupClick,
    searchMessagesInInbox,
    refetchGroup,
    mailGroup,
  }
}
