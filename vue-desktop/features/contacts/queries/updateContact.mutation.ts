import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

import type { ContactApiPayload } from '../utils/contactEditorForm'

export function useUpdateContactMutation() {
  return useMutation({
    mutationFn: (contact: ContactApiPayload) =>
      postContactsMethod('UpdateContact', {
        Contact: contact,
      }),
  })
}
