import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface DeleteContactsParams {
  Storage: string
  UUIDs: string[]
}

export function useDeleteContactsMutation() {
  return useMutation({
    mutationFn: (params: DeleteContactsParams) =>
      postContactsMethod('DeleteContacts', {
        Storage: params.Storage,
        UUIDs: params.UUIDs,
      }),
  })
}
