export interface ContactsDragData {
  fromStorage: string
  contactUuids: string[]
}

export type ContactsDropZoneData =
  | {
      type: 'group'
      targetId: string
    }
  | {
      type: 'storage'
      targetId: string
    }
