import { useMutation } from '@tanstack/vue-query'

import type { ContactApiPayload } from '../utils/contactEditorForm'
import { postContactsMethod } from '../utils/contactsApi'

export interface CreateContactMutationParams {
  Contact: ContactApiPayload
}

export interface CreateContactResult {
  UUID: string
}

function parseCreateContactResult(result: unknown): CreateContactResult {
  if (!result || typeof result !== 'object') {
    throw new Error('Invalid create contact response')
  }

  const uuid = (result as Record<string, unknown>).UUID

  if (typeof uuid !== 'string' || uuid === '') {
    throw new Error('Invalid create contact response')
  }

  return { UUID: uuid }
}

export function useCreateFullContactMutation() {
  return useMutation({
    mutationFn: async (contact: ContactApiPayload) => {
      const result = await postContactsMethod('CreateContact', {
        Contact: contact,
      })

      return parseCreateContactResult(result)
    },
  })
}
