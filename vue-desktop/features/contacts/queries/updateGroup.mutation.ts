import { useMutation } from '@tanstack/vue-query'

import type { ContactGroupApiPayload } from '../types/contactGroupDetail'
import { postContactsMethod } from '../utils/contactsApi'

export function useUpdateGroupMutation() {
  return useMutation({
    mutationFn: (group: ContactGroupApiPayload) =>
      postContactsMethod('UpdateGroup', {
        Group: group,
      }),
  })
}
