import type { QueryClient } from '@tanstack/vue-query'

import { getNumberSetting } from '@/commons/utils/settings'

export interface ContactPgpFlags {
  PgpEncryptMessages: boolean
  PgpSignMessages: boolean
}

interface PatchContactPgpFlagsParams extends ContactPgpFlags {
  UUID: string
  storage: string
}

function getPgpFlagCacheKey(flagName: string, isTeam: boolean): string {
  if (isTeam) {
    const userId = getNumberSetting('User.Id', 0)

    return `${flagName}_${userId}`
  }

  return flagName
}

function patchRawContactPgpFlags(
  raw: Record<string, unknown>,
  params: PatchContactPgpFlagsParams,
): Record<string, unknown> {
  const isTeam = params.storage === 'team'
  const encryptKey = getPgpFlagCacheKey('OpenPgpWebclient::PgpEncryptMessages', isTeam)
  const signKey = getPgpFlagCacheKey('OpenPgpWebclient::PgpSignMessages', isTeam)

  return {
    ...raw,
    [encryptKey]: params.PgpEncryptMessages,
    [signKey]: params.PgpSignMessages,
  }
}

export function patchContactPgpFlagsInQueryCache(
  queryClient: QueryClient,
  params: PatchContactPgpFlagsParams,
): void {
  queryClient.setQueryData(['Contacts', 'GetContact', { UUID: params.UUID }], (current: unknown) => {
    if (!current || typeof current !== 'object') {
      return current
    }

    return patchRawContactPgpFlags(current as Record<string, unknown>, params)
  })
}
