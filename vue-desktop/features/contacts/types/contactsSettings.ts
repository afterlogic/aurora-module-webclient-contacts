export interface ContactStorage {
  Id: string
  DisplayName: string
  EntityId?: number
  Owner?: string
  CTag?: string
  Display?: boolean
  Shared?: boolean
  Access?: number
  Shares?: Array<{
    PublicId: string
    Access: number
    GroupId?: number
    IsAll?: boolean
    IsGroup?: boolean
  }>
}

export interface ContactsSortBySettings {
  allow: boolean
  displayOptions: unknown[]
  defaultSortBy: string
  defaultSortOrder: string
}

export interface ContactsModuleSettings {
  contactsPerPage: number
  importContactsLink: string
  addressBooks: ContactStorage[]
  storages: ContactStorage[]
  defaultStorage: string
  allowAddressBooksManagement: boolean
  importExportFormats: unknown[]
  saveVcfServerModuleName: string
  contactsSortBy: ContactsSortBySettings
}
