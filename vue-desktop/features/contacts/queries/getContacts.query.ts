import { keepPreviousData, useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { parseContactsListResponse } from '../utils/parseContactList'

export interface GetContactsParams {
  Offset: number
  Limit: number
  SortField: number
  SortOrder: number
  Search: string
  GroupUUID: string
  Storage: string
}

export function useGetContactsQuery(params: Ref<GetContactsParams | null>) {
  return useQuery({
    queryKey: computed(() => ['Contacts', 'GetContacts', params.value]),
    enabled: computed(() => params.value != null),
    placeholderData: keepPreviousData,
    select: parseContactsListResponse,
  })
}
