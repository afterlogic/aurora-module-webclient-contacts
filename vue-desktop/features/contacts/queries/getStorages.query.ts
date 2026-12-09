import { useQuery } from '@tanstack/vue-query'

import { parseContactStoragesResponse } from '../utils/parseContactStorages'

export const CONTACTS_STORAGES_QUERY_KEY = ['Contacts', 'GetStorages', {}] as const

export function useGetContactStoragesQuery() {
  return useQuery({
    queryKey: CONTACTS_STORAGES_QUERY_KEY,
    select: parseContactStoragesResponse,
  })
}
