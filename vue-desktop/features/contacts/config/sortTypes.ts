export const ContactSortOrder = {
  Asc: 0,
  Desc: 1,
} as const

export type ContactSortOrderValue = (typeof ContactSortOrder)[keyof typeof ContactSortOrder]

export const DEFAULT_CONTACT_SORT_FIELD_MAP: Record<string, number> = {
  Name: 1,
  Email: 2,
  Frequency: 3,
}
