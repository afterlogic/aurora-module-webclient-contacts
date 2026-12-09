import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface AddContactsToGroupParams {
  GroupUUID: string
  ContactUUIDs: string[]
}

export function useAddContactsToGroupMutation() {
  return useMutation({
    mutationFn: (params: AddContactsToGroupParams) =>
      postContactsMethod('AddContactsToGroup', {
        GroupUUID: params.GroupUUID,
        ContactUUIDs: params.ContactUUIDs,
      }),
  })
}
