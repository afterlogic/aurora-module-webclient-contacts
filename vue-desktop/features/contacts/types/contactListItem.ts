export interface ContactListItem {
  UUID: string
  Name: string
  Email: string
  Storage: string
  IsTeam: boolean
  IsSharedToAll: boolean
  ItsMe: boolean
  HasPgpPublicKey: boolean
  IsGroup: boolean
  ReadOnly: boolean
}

export interface ContactListItemView extends ContactListItem {
  checked: boolean
  selected: boolean
}

export interface ContactsListResult {
  contactCount: number
  list: ContactListItem[]
}
