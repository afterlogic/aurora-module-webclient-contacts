import { getApiBaseUrl } from '@/commons/config/api'
import { AUTH_TOKEN_COOKIE_KEY } from '@/commons/config/cookies'
import { useSettingsStore } from '@/commons/store'
import { ensureDeviceId } from '@/commons/utils/device'
import { cookieStorage } from '@/commons/utils/storages/storages'

export interface ExportContactsParams {
  Format: string
  Storage: string
  GroupUUID: string
  ContactUUIDs: string[]
}

function downloadTextFile(content: string, fileName: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = objectUrl
  link.download = fileName
  link.click()
  URL.revokeObjectURL(objectUrl)
}

export async function exportContacts(
  params: ExportContactsParams,
  fileName: string,
): Promise<void> {
  const settingsStore = useSettingsStore()
  const tenantName = settingsStore.tenantName ?? ''
  const bearerToken = cookieStorage.getItem(AUTH_TOKEN_COOKIE_KEY) ?? ''
  const body = new URLSearchParams({
    Module: 'Contacts',
    Method: 'Export',
    Parameters: JSON.stringify({
      Format: params.Format,
      Storage: params.Storage,
      GroupUUID: params.GroupUUID,
      ContactUUIDs: params.ContactUUIDs,
    }),
    Format: 'Raw',
    TenantName: tenantName,
  })

  const headers = new Headers({
    'X-Client': 'WebClient',
    'X-DeviceId': ensureDeviceId(),
  })

  if (bearerToken) {
    headers.set('Authorization', `Bearer ${bearerToken}`)
  }

  const response = await fetch(`${getApiBaseUrl()}/Contacts::Export`, {
    method: 'POST',
    body,
    headers,
    credentials: import.meta.env.DEV ? 'include' : 'same-origin',
  })

  cookieStorage.syncFromResponse(response)

  const responseText = await response.text()

  if (!response.ok) {
    throw new Error('Contacts export request failed')
  }

  downloadTextFile(responseText, `${fileName}.${params.Format.toLowerCase()}`)
}
