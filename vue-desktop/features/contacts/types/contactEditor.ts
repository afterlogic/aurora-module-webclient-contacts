export interface ContactEditorForm {
  UUID: string
  Storage: string
  ETag: string
  ItsMe: boolean
  IsTeam: boolean
  ReadOnly: boolean
  DisplayName: string
  FirstName: string
  LastName: string
  NickName: string
  Skype: string
  Facebook: string
  PrimaryEmail: number
  PrimaryPhone: number
  PrimaryAddress: number
  PersonalEmail: string
  PersonalStreetAddress: string
  PersonalCity: string
  PersonalState: string
  PersonalZipCode: string
  PersonalCountry: string
  PersonalWeb: string
  PersonalFax: string
  PersonalPhone: string
  PersonalMobile: string
  BusinessEmail: string
  BusinessCompany: string
  BusinessDepartment: string
  BusinessJob: string
  BusinessOffice: string
  BusinessStreetAddress: string
  BusinessCity: string
  BusinessState: string
  BusinessZipCode: string
  BusinessCountry: string
  BusinessWeb: string
  BusinessFax: string
  BusinessPhone: string
  OtherEmail: string
  OtherBirthMonth: number
  OtherBirthDay: number
  OtherBirthYear: number
  OtherNotes: string
  PublicPgpKey: string
  PgpEncryptMessages: boolean
  PgpSignMessages: boolean
  GroupUUIDs: string[]
}

export interface ContactEditorSelectOption {
  text: string
  value: number
}
