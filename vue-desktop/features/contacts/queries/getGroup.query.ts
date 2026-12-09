import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { parseContactGroupDetailResponse } from '../utils/parseContactGroupDetail'

export interface GetGroupParams {
  UUID: string
}

export function useGetGroupQuery(params: Ref<GetGroupParams | null>) {
  return useQuery({
    queryKey: computed(() => ['Contacts', 'GetGroup', params.value]),
    enabled: computed(() => params.value != null && params.value.UUID !== ''),
    select: parseContactGroupDetailResponse,
  })
}
