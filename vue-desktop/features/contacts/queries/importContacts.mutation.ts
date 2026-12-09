import { useMutation } from '@tanstack/vue-query'

import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

export interface ImportContactsMutationParams {
  file: File
  GroupUUID: string
  Storage: string
}

export interface ImportContactsResult {
  ImportedCount: number
}

function parseImportContactsResult(result: unknown): ImportContactsResult {
  if (!result || typeof result !== 'object') {
    throw new Error('Invalid import contacts response')
  }

  const importedCount = Number((result as Record<string, unknown>).ImportedCount)

  return {
    ImportedCount: Number.isFinite(importedCount) ? Math.trunc(importedCount) : 0,
  }
}

export function useImportContactsMutation() {
  return useMutation({
    mutationFn: async (params: ImportContactsMutationParams) => {
      const response = await getAjax().upload({
        module: 'Contacts',
        method: 'Import',
        file: params.file,
        parameters: {
          GroupUUID: params.GroupUUID,
          Storage: params.Storage,
        },
      })

      if (isFailedApiResult(response.Result)) {
        if (shouldDisplayApiError(response.ErrorCode)) {
          showErrorByCode(response)
        }

        const error = new Error('Contacts import request failed') as Error & {
          errorCode?: number
        }
        error.errorCode = response.ErrorCode
        throw error
      }

      return parseImportContactsResult(response.Result)
    },
  })
}
