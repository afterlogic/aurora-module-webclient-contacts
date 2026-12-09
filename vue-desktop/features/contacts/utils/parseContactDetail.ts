import { t } from '@/commons/i18n/i18n'

import { getNumberSetting } from '@/commons/utils/settings'

import type { ContactDetail } from '../types/contactDetail'

function readString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readInt(value: unknown, defaultValue = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value)

  return Number.isFinite(parsed) ? Math.trunc(parsed) : defaultValue
}

function readBool(value: unknown): boolean {
  return value === true
}

function readPrimaryEmail(raw: Record<string, unknown>): string {
  const primaryEmail = readInt(raw.PrimaryEmail, 0)

  if (primaryEmail === 1) {
    return readString(raw.BusinessEmail)
  }

  if (primaryEmail === 2) {
    return readString(raw.OtherEmail)
  }

  return readString(raw.PersonalEmail)
}

function birthdayIsEmpty(month: number, day: number, year: number): boolean {
  return month === 0 || day === 0 || year === 0
}

function formatBirthday(month: number, day: number, year: number): string {
  if (birthdayIsEmpty(month, day, year)) {
    return ''
  }

  const date = new Date(year, month > 0 ? month - 1 : 0, day)
  const formattedDate = date.toLocaleDateString()

  const today = new Date()
  let age = today.getFullYear() - year

  if (
    today.getMonth() < (month > 0 ? month - 1 : 0) ||
    (today.getMonth() === (month > 0 ? month - 1 : 0) && today.getDate() < day)
  ) {
    age -= 1
  }

  const ageText = t(
    'CONTACTSWEBCLIENT/LABEL_YEARS_PLURAL',
    { COUNT: String(age) },
    undefined,
    age,
  )

  return `${formattedDate} (${ageText})`
}

function readPgpFlag(raw: Record<string, unknown>, flagName: string, isTeam: boolean): boolean {
  if (isTeam) {
    const userId = getNumberSetting('User.Id', 0)

    return readBool(raw[`${flagName}_${userId}`])
  }

  return readBool(raw[flagName])
}

export function parseContactDetailResponse(result: unknown): ContactDetail | null {
  if (!result || typeof result !== 'object') {
    return null
  }

  const raw = result as Record<string, unknown>
  const uuid = readString(raw.UUID)

  if (uuid === '') {
    return null
  }

  const storage = readString(raw.Storage)
  const isTeam = storage === 'team'
  const birthMonth = readInt(raw.BirthMonth)
  const birthDay = readInt(raw.BirthDay)
  const birthYear = readInt(raw.BirthYear)
  const primaryEmail = readInt(raw.PrimaryEmail, 0)
  const primaryPhone = readInt(raw.PrimaryPhone, 0)
  const primaryAddress = readInt(raw.PrimaryAddress, 0)

  return {
    UUID: uuid,
    Storage: storage,
    ReadOnly: readBool(raw.ReadOnly),
    ItsMe: readBool(raw.ItsMe),
    IsTeam: isTeam,
    DisplayName: readString(raw.FullName),
    FirstName: readString(raw.FirstName),
    LastName: readString(raw.LastName),
    NickName: readString(raw.NickName),
    Skype: readString(raw.Skype),
    Facebook: readString(raw.Facebook),
    PrimaryEmail: primaryEmail,
    PrimaryPhone: primaryPhone,
    PrimaryAddress: primaryAddress,
    ETag: readString(raw.ETag),
    Email: readPrimaryEmail(raw),
    PersonalEmail: readString(raw.PersonalEmail),
    PersonalStreetAddress: readString(raw.PersonalAddress),
    PersonalCity: readString(raw.PersonalCity),
    PersonalState: readString(raw.PersonalState),
    PersonalZipCode: readString(raw.PersonalZip),
    PersonalCountry: readString(raw.PersonalCountry),
    PersonalWeb: readString(raw.PersonalWeb),
    PersonalFax: readString(raw.PersonalFax),
    PersonalPhone: readString(raw.PersonalPhone),
    PersonalMobile: readString(raw.PersonalMobile),
    BusinessEmail: readString(raw.BusinessEmail),
    BusinessCompany: readString(raw.BusinessCompany),
    BusinessDepartment: readString(raw.BusinessDepartment),
    BusinessJob: readString(raw.BusinessJobTitle),
    BusinessOffice: readString(raw.BusinessOffice),
    BusinessStreetAddress: readString(raw.BusinessAddress),
    BusinessCity: readString(raw.BusinessCity),
    BusinessState: readString(raw.BusinessState),
    BusinessZipCode: readString(raw.BusinessZip),
    BusinessCountry: readString(raw.BusinessCountry),
    BusinessWeb: readString(raw.BusinessWeb),
    BusinessFax: readString(raw.BusinessFax),
    BusinessPhone: readString(raw.BusinessPhone),
    OtherEmail: readString(raw.OtherEmail),
    OtherBirthMonth: birthMonth,
    OtherBirthDay: birthDay,
    OtherBirthYear: birthYear,
    OtherBirthday: formatBirthday(birthMonth, birthDay, birthYear),
    OtherNotes: readString(raw.Notes),
    PublicPgpKey: readString(raw['OpenPgpWebclient::PgpKey']),
    PgpEncryptMessages: readPgpFlag(raw, 'OpenPgpWebclient::PgpEncryptMessages', isTeam),
    PgpSignMessages: readPgpFlag(raw, 'OpenPgpWebclient::PgpSignMessages', isTeam),
    GroupUUIDs: Array.isArray(raw.GroupUUIDs)
      ? raw.GroupUUIDs.filter((entry): entry is string => typeof entry === 'string')
      : [],
  }
}

export function isExternalLink(value: string): boolean {
  return /^https?:\/\//i.test(value)
}

export function contactPersonalIsEmpty(contact: ContactDetail): boolean {
  const personalEmail =
    contact.PersonalEmail !== '' && contact.PersonalEmail !== contact.Email
      ? contact.PersonalEmail
      : ''

  return (
    personalEmail +
    contact.PersonalStreetAddress +
    contact.PersonalCity +
    contact.PersonalState +
    contact.PersonalZipCode +
    contact.PersonalCountry +
    contact.PersonalWeb +
    contact.PersonalFax +
    contact.PersonalPhone +
    contact.PersonalMobile
  ) === ''
}

export function contactBusinessIsEmpty(contact: ContactDetail): boolean {
  const businessEmail =
    contact.BusinessEmail !== '' && contact.BusinessEmail !== contact.Email
      ? contact.BusinessEmail
      : ''

  return (
    businessEmail +
    contact.BusinessCompany +
    contact.BusinessDepartment +
    contact.BusinessJob +
    contact.BusinessOffice +
    contact.BusinessStreetAddress +
    contact.BusinessCity +
    contact.BusinessState +
    contact.BusinessZipCode +
    contact.BusinessCountry +
    contact.BusinessWeb +
    contact.BusinessFax +
    contact.BusinessPhone
  ) === ''
}

export function contactOtherIsEmpty(contact: ContactDetail): boolean {
  const otherEmail =
    contact.OtherEmail !== '' && contact.OtherEmail !== contact.Email ? contact.OtherEmail : ''

  return (otherEmail + contact.OtherNotes === '' && contact.OtherBirthday === '')
}

export function contactHasEmails(contact: ContactDetail): boolean {
  return [contact.Email, contact.PersonalEmail, contact.BusinessEmail, contact.OtherEmail].some(
    (entry) => entry !== '',
  )
}

export function getContactEmailsString(contact: ContactDetail): string {
  return [
    ...new Set(
      [contact.Email, contact.PersonalEmail, contact.BusinessEmail, contact.OtherEmail].filter(
        Boolean,
      ),
    ),
  ].join(',')
}
