import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface MoveContactsToStorageParams {
  FromStorage: string
  ToStorage: string
  UUIDs: string[]
}

export function useMoveContactsToStorageMutation() {
  return useMutation({
    mutationFn: (params: MoveContactsToStorageParams) =>
      postContactsMethod('MoveContactsToStorage', {
        FromStorage: params.FromStorage,
        ToStorage: params.ToStorage,
        UUIDs: params.UUIDs,
      }),
  })
}
