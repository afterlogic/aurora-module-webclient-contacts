import { useQuery } from '@tanstack/vue-query'

import { parseContactGroups } from '../utils/parseContactGroups'

export const CONTACTS_GROUPS_QUERY_KEY = ['Contacts', 'GetGroups', {}] as const

export function useGetContactGroupsQuery() {
  return useQuery({
    queryKey: CONTACTS_GROUPS_QUERY_KEY,
    select: parseContactGroups,
  })
}
