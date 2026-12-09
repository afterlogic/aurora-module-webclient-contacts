import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface DeleteGroupParams {
  UUID: string
}

export function useDeleteGroupMutation() {
  return useMutation({
    mutationFn: (params: DeleteGroupParams) =>
      postContactsMethod('DeleteGroup', {
        UUID: params.UUID,
      }),
  })
}
