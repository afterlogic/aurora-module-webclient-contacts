import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { getUserPublicId } from '@/commons/utils/user'

import {
  addAddressBookToContactStoragesQuery,
  replaceAddressBookInContactStoragesQuery,
  restoreContactStoragesQuery,
  snapshotContactStoragesQuery,
} from '../utils/contactsStoragesCache'
import { postContactsMethod } from '../utils/contactsApi'
import { CONTACTS_STORAGES_QUERY_KEY } from './getStorages.query'

export interface CreateAddressBookParameters extends Record<string, unknown> {
  AddressBookName: string
}

interface CreateAddressBookMutationContext {
  snapshot: unknown
  optimisticId: string
}

export function useCreateAddressBookMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (parameters: CreateAddressBookParameters) => {
      return postContactsMethod('CreateAddressBook', parameters)
    },
    onMutate: async (parameters): Promise<CreateAddressBookMutationContext> => {
      await queryClient.cancelQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
      const snapshot = snapshotContactStoragesQuery(queryClient)
      const optimisticId = `optimistic-${crypto.randomUUID()}`

      addAddressBookToContactStoragesQuery(queryClient, {
        Id: optimisticId,
        EntityId: 0,
        DisplayName: parameters.AddressBookName,
        Display: true,
        Owner: getUserPublicId(),
      })

      return { snapshot, optimisticId }
    },
    onError: (_error, _parameters, context) => {
      if (context?.snapshot !== undefined) {
        restoreContactStoragesQuery(queryClient, context.snapshot)
      }
    },
    onSuccess: (created, _parameters, context) => {
      if (!context?.optimisticId || !created || typeof created !== 'object') {
        return
      }

      replaceAddressBookInContactStoragesQuery(
        queryClient,
        context.optimisticId,
        created as Record<string, unknown>,
      )
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
    },
  })
}
