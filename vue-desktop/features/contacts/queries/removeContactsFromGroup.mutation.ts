import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface RemoveContactsFromGroupParams {
  GroupUUID: string
  ContactUUIDs: string[]
}

export function useRemoveContactsFromGroupMutation() {
  return useMutation({
    mutationFn: (params: RemoveContactsFromGroupParams) =>
      postContactsMethod('RemoveContactsFromGroup', {
        GroupUUID: params.GroupUUID,
        ContactUUIDs: params.ContactUUIDs,
      }),
  })
}
