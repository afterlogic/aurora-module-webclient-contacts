import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { parseContactDetailResponse } from '../utils/parseContactDetail'

export interface GetContactParams {
  UUID: string
}

export function useGetContactQuery(params: Ref<GetContactParams | null>) {
  return useQuery({
    queryKey: computed(() => ['Contacts', 'GetContact', params.value]),
    enabled: computed(() => params.value != null && params.value.UUID !== ''),
    select: parseContactDetailResponse,
  })
}
