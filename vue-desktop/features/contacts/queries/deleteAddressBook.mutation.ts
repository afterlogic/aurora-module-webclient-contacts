import { useMutation, useQueryClient } from '@tanstack/vue-query'

import {
  removeAddressBookFromContactStoragesQuery,
  restoreContactStoragesQuery,
  snapshotContactStoragesQuery,
} from '../utils/contactsStoragesCache'
import { postContactsMethod } from '../utils/contactsApi'
import { CONTACTS_STORAGES_QUERY_KEY } from './getStorages.query'

export interface DeleteAddressBookParameters extends Record<string, unknown> {
  EntityId: number
}

interface DeleteAddressBookMutationContext {
  snapshot: unknown
}

export function useDeleteAddressBookMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (parameters: DeleteAddressBookParameters) => {
      return postContactsMethod('DeleteAddressBook', parameters)
    },
    onMutate: async (parameters): Promise<DeleteAddressBookMutationContext> => {
      await queryClient.cancelQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
      const snapshot = snapshotContactStoragesQuery(queryClient)

      removeAddressBookFromContactStoragesQuery(queryClient, parameters.EntityId)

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
