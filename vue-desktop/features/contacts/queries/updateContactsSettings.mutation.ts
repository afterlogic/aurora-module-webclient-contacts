import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface UpdateContactsSettingsParameters extends Record<string, unknown> {
  ContactsPerPage: number
}

export function useUpdateContactsSettingsMutation() {
  return useMutation({
    mutationFn: async (parameters: UpdateContactsSettingsParameters) => {
      return postContactsMethod('UpdateSettings', parameters)
    },
  })
}
