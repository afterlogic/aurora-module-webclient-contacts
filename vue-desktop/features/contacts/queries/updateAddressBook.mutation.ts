import { useMutation, useQueryClient } from '@tanstack/vue-query'

import {
  restoreContactStoragesQuery,
  snapshotContactStoragesQuery,
  updateAddressBookInContactStoragesQuery,
} from '../utils/contactsStoragesCache'
import { postContactsMethod } from '../utils/contactsApi'
import { CONTACTS_STORAGES_QUERY_KEY } from './getStorages.query'

export interface UpdateAddressBookParameters extends Record<string, unknown> {
  EntityId: number
  AddressBookName: string
}

interface UpdateAddressBookMutationContext {
  snapshot: unknown
}

export function useUpdateAddressBookMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (parameters: UpdateAddressBookParameters) => {
      return postContactsMethod('UpdateAddressBook', parameters)
    },
    onMutate: async (parameters): Promise<UpdateAddressBookMutationContext> => {
      await queryClient.cancelQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
      const snapshot = snapshotContactStoragesQuery(queryClient)

      updateAddressBookInContactStoragesQuery(
        queryClient,
        parameters.EntityId,
        parameters.AddressBookName,
      )

      return { snapshot }
    },
    onError: (_error, _parameters, context) => {
      if (context?.snapshot !== undefined) {
        restoreContactStoragesQuery(queryClient, context.snapshot)
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
    },
  })
}
