export const CONTACTS_ROUTE_NAME = 'contacts'

const DEFAULT_CONTACTS_HASH_MODULE_NAME = 'contacts'

/** Vue Router path (leading slash, no hash). */
export function getContactsPath(): string {
  return `/${DEFAULT_CONTACTS_HASH_MODULE_NAME}`
}

/** Legacy hash href (no slash after `#`). */
export function getContactsHash(): string {
  return `#${DEFAULT_CONTACTS_HASH_MODULE_NAME}`
}
