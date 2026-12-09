import { CONTACTS_LAST_STORAGE_KEY } from '@/commons/config/contacts'
import { sessionStorage } from '@/commons/utils/storages/storages'

export interface ContactsLastRouteState {
  storage: string
  groupUUID: string
}

function readContactsLastRouteState(): ContactsLastRouteState {
  const raw = sessionStorage.getItem(CONTACTS_LAST_STORAGE_KEY)

  if (raw == null || raw === '') {
    return { storage: '', groupUUID: '' }
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ContactsLastRouteState>

    return {
      storage: typeof parsed.storage === 'string' ? parsed.storage : '',
      groupUUID: typeof parsed.groupUUID === 'string' ? parsed.groupUUID : '',
    }
  } catch {
    return { storage: raw, groupUUID: '' }
  }
}

export function getContactsLastRouteState(): ContactsLastRouteState {
  return readContactsLastRouteState()
}

export function getContactsLastStorage(): string {
  return readContactsLastRouteState().storage
}

export function setContactsLastRouteState(state: ContactsLastRouteState): void {
  if (state.storage === '') {
    sessionStorage.removeItem(CONTACTS_LAST_STORAGE_KEY)
    return
  }

  sessionStorage.setItem(CONTACTS_LAST_STORAGE_KEY, JSON.stringify(state))
}
