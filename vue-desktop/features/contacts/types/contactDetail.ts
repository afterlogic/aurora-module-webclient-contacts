export interface ContactGroupRef {
  UUID: string
  Name: string
}

export interface ContactDetail {
  UUID: string
  Storage: string
  ReadOnly: boolean
  ItsMe: boolean
  IsTeam: boolean
  DisplayName: string
  FirstName: string
  LastName: string
  NickName: string
  Skype: string
  Facebook: string
  PrimaryEmail: number
  PrimaryPhone: number
  PrimaryAddress: number
  ETag: string
  Email: string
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
  OtherBirthday: string
  OtherNotes: string
  PublicPgpKey: string
  PgpEncryptMessages: boolean
  PgpSignMessages: boolean
  GroupUUIDs: string[]
}
