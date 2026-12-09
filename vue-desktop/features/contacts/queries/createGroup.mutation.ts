import { useMutation } from '@tanstack/vue-query'

import type { ContactGroupApiPayload } from '../types/contactGroupDetail'
import { postContactsMethod } from '../utils/contactsApi'

function parseCreateGroupResult(result: unknown): string {
  if (typeof result === 'string' && result !== '') {
    return result
  }

  if (result && typeof result === 'object') {
    const uuid = (result as Record<string, unknown>).UUID

    if (typeof uuid === 'string' && uuid !== '') {
      return uuid
    }
  }

  return ''
}

export function useCreateGroupMutation() {
  return useMutation({
    mutationFn: async (group: ContactGroupApiPayload) => {
      const result = await postContactsMethod('CreateGroup', {
        Group: group,
      })

      return parseCreateGroupResult(result)
    },
  })
}
