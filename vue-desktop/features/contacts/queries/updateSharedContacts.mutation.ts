import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface UpdateSharedContactsParams {
  UUIDs: string[]
}

export function useUpdateSharedContactsMutation() {
  return useMutation({
    mutationFn: (params: UpdateSharedContactsParams) =>
      postContactsMethod('UpdateSharedContacts', {
        UUIDs: params.UUIDs,
      }),
  })
}
