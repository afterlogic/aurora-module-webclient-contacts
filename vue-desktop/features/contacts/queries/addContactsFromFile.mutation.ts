import { useMutation } from '@tanstack/vue-query'

import { postContactsMethod } from '../utils/contactsApi'

export interface AddContactsFromFileParams {
  File: string
}

export interface AddContactsFromFileResult {
  ParsedCount: number
  ImportedCount: number
  ImportedUids: string[]
}

function parseAddContactsFromFileResult(result: unknown): AddContactsFromFileResult {
  if (!result || typeof result !== 'object') {
    throw new Error('Invalid add contacts from file response')
  }

  const data = result as Record<string, unknown>
  const parsedCount = Number(data.ParsedCount)
  const importedCount = Number(data.ImportedCount)
  const importedUids = Array.isArray(data.ImportedUids)
    ? data.ImportedUids.filter((uid): uid is string => typeof uid === 'string')
    : []

  return {
    ParsedCount: Number.isFinite(parsedCount) ? Math.trunc(parsedCount) : 0,
    ImportedCount: Number.isFinite(importedCount) ? Math.trunc(importedCount) : 0,
    ImportedUids: importedUids,
  }
}

export function useAddContactsFromFileMutation() {
  return useMutation({
    mutationFn: async (params: AddContactsFromFileParams) => {
      const result = await postContactsMethod('AddContactsFromFile', {
        File: params.File,
      })

      return parseAddContactsFromFileResult(result)
    },
  })
}
