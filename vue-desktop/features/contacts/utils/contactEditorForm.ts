import {
  ContactsPrimaryAddress,
  ContactsPrimaryEmail,
  ContactsPrimaryPhone,
} from '@/commons/config/contacts'
import { t } from '@/commons/i18n/i18n'
import type { NewContactParams } from '@/commons/utils/newContactParams'

import type { ContactDetail } from '../types/contactDetail'
import type { ContactEditorForm, ContactEditorSelectOption } from '../types/contactEditor'

export function createEmptyContactEditorForm(): ContactEditorForm {
  return {
    UUID: '',
    Storage: 'personal',
    ETag: '',
    ItsMe: false,
    IsTeam: false,
    ReadOnly: false,
    DisplayName: '',
    FirstName: '',
    LastName: '',
    NickName: '',
    Skype: '',
    Facebook: '',
    PrimaryEmail: ContactsPrimaryEmail.Personal,
    PrimaryPhone: ContactsPrimaryPhone.Mobile,
    PrimaryAddress: ContactsPrimaryAddress.Personal,
    PersonalEmail: '',
    PersonalStreetAddress: '',
    PersonalCity: '',
    PersonalState: '',
    PersonalZipCode: '',
    PersonalCountry: '',
    PersonalWeb: '',
    PersonalFax: '',
    PersonalPhone: '',
    PersonalMobile: '',
    BusinessEmail: '',
    BusinessCompany: '',
    BusinessDepartment: '',
    BusinessJob: '',
    BusinessOffice: '',
    BusinessStreetAddress: '',
    BusinessCity: '',
    BusinessState: '',
    BusinessZipCode: '',
    BusinessCountry: '',
    BusinessWeb: '',
    BusinessFax: '',
    BusinessPhone: '',
    OtherEmail: '',
    OtherBirthMonth: 0,
    OtherBirthDay: 0,
    OtherBirthYear: 0,
    OtherNotes: '',
    PublicPgpKey: '',
    PgpEncryptMessages: false,
    PgpSignMessages: false,
    GroupUUIDs: [],
  }
}

export function contactDetailToEditorForm(contact: ContactDetail): ContactEditorForm {
  return {
    UUID: contact.UUID,
    Storage: contact.Storage,
    ETag: contact.ETag,
    ItsMe: contact.ItsMe,
    IsTeam: contact.IsTeam,
    ReadOnly: contact.ReadOnly,
    DisplayName: contact.DisplayName,
    FirstName: contact.FirstName,
    LastName: contact.LastName,
    NickName: contact.NickName,
    Skype: contact.Skype,
    Facebook: contact.Facebook,
    PrimaryEmail: contact.PrimaryEmail,
    PrimaryPhone: contact.PrimaryPhone,
    PrimaryAddress: contact.PrimaryAddress,
    PersonalEmail: contact.PersonalEmail,
    PersonalStreetAddress: contact.PersonalStreetAddress,
    PersonalCity: contact.PersonalCity,
    PersonalState: contact.PersonalState,
    PersonalZipCode: contact.PersonalZipCode,
    PersonalCountry: contact.PersonalCountry,
    PersonalWeb: contact.PersonalWeb,
    PersonalFax: contact.PersonalFax,
    PersonalPhone: contact.PersonalPhone,
    PersonalMobile: contact.PersonalMobile,
    BusinessEmail: contact.BusinessEmail,
    BusinessCompany: contact.BusinessCompany,
    BusinessDepartment: contact.BusinessDepartment,
    BusinessJob: contact.BusinessJob,
    BusinessOffice: contact.BusinessOffice,
    BusinessStreetAddress: contact.BusinessStreetAddress,
    BusinessCity: contact.BusinessCity,
    BusinessState: contact.BusinessState,
    BusinessZipCode: contact.BusinessZipCode,
    BusinessCountry: contact.BusinessCountry,
    BusinessWeb: contact.BusinessWeb,
    BusinessFax: contact.BusinessFax,
    BusinessPhone: contact.BusinessPhone,
    OtherEmail: contact.OtherEmail,
    OtherBirthMonth: contact.OtherBirthMonth,
    OtherBirthDay: contact.OtherBirthDay,
    OtherBirthYear: contact.OtherBirthYear,
    OtherNotes: contact.OtherNotes,
    PublicPgpKey: contact.PublicPgpKey,
    PgpEncryptMessages: contact.PgpEncryptMessages,
    PgpSignMessages: contact.PgpSignMessages,
    GroupUUIDs: [...contact.GroupUUIDs],
  }
}

export function applyNewContactParamsToForm(
  form: ContactEditorForm,
  params: NewContactParams,
): void {
  form.DisplayName = params.displayName
  form.Skype = params.skype
  form.Facebook = params.facebook
  form.PersonalEmail = params.email
  form.PersonalMobile = params.phone
  form.PersonalStreetAddress = params.address
  form.PrimaryEmail = ContactsPrimaryEmail.Personal
  form.PrimaryPhone = ContactsPrimaryPhone.Mobile
  form.PrimaryAddress = ContactsPrimaryAddress.Personal
}

export function getEditorEmail(form: ContactEditorForm): string {
  switch (form.PrimaryEmail) {
    case ContactsPrimaryEmail.Business:
      return form.BusinessEmail
    case ContactsPrimaryEmail.Other:
      return form.OtherEmail
    default:
      return form.PersonalEmail
  }
}

export function setEditorEmail(form: ContactEditorForm, value: string): void {
  switch (form.PrimaryEmail) {
    case ContactsPrimaryEmail.Business:
      form.BusinessEmail = value
      break
    case ContactsPrimaryEmail.Other:
      form.OtherEmail = value
      break
    default:
      form.PersonalEmail = value
      break
  }
}

export function getEditorPhone(form: ContactEditorForm): string {
  switch (form.PrimaryPhone) {
    case ContactsPrimaryPhone.Personal:
      return form.PersonalPhone
    case ContactsPrimaryPhone.Business:
      return form.BusinessPhone
    default:
      return form.PersonalMobile
  }
}

export function setEditorPhone(form: ContactEditorForm, value: string): void {
  switch (form.PrimaryPhone) {
    case ContactsPrimaryPhone.Personal:
      form.PersonalPhone = value
      break
    case ContactsPrimaryPhone.Business:
      form.BusinessPhone = value
      break
    default:
      form.PersonalMobile = value
      break
  }
}

export function getEditorAddress(form: ContactEditorForm): string {
  switch (form.PrimaryAddress) {
    case ContactsPrimaryAddress.Business:
      return form.BusinessStreetAddress
    default:
      return form.PersonalStreetAddress
  }
}

export function setEditorAddress(form: ContactEditorForm, value: string): void {
  switch (form.PrimaryAddress) {
    case ContactsPrimaryAddress.Business:
      form.BusinessStreetAddress = value
      break
    default:
      form.PersonalStreetAddress = value
      break
  }
}

export function getEditorEmailOptions(form: ContactEditorForm): ContactEditorSelectOption[] {
  const options: ContactEditorSelectOption[] = []

  if (form.PersonalEmail !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_PERSONAL')}: ${form.PersonalEmail}`,
      value: ContactsPrimaryEmail.Personal,
    })
  }

  if (form.BusinessEmail !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_BUSINESS')}: ${form.BusinessEmail}`,
      value: ContactsPrimaryEmail.Business,
    })
  }

  if (form.OtherEmail !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_OTHER')}: ${form.OtherEmail}`,
      value: ContactsPrimaryEmail.Other,
    })
  }

  return options
}

export function getEditorPhoneOptions(form: ContactEditorForm): ContactEditorSelectOption[] {
  const options: ContactEditorSelectOption[] = []

  if (form.PersonalMobile !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_MOBILE')}: ${form.PersonalMobile}`,
      value: ContactsPrimaryPhone.Mobile,
    })
  }

  if (form.PersonalPhone !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_PERSONAL')}: ${form.PersonalPhone}`,
      value: ContactsPrimaryPhone.Personal,
    })
  }

  if (form.BusinessPhone !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_BUSINESS')}: ${form.BusinessPhone}`,
      value: ContactsPrimaryPhone.Business,
    })
  }

  return options
}

export function getEditorAddressOptions(form: ContactEditorForm): ContactEditorSelectOption[] {
  const options: ContactEditorSelectOption[] = []

  if (form.PersonalStreetAddress !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_PERSONAL')}: ${form.PersonalStreetAddress}`,
      value: ContactsPrimaryAddress.Personal,
    })
  }

  if (form.BusinessStreetAddress !== '') {
    options.push({
      text: `${t('CONTACTSWEBCLIENT/LABEL_BUSINESS')}: ${form.BusinessStreetAddress}`,
      value: ContactsPrimaryAddress.Business,
    })
  }

  return options
}

export function editorFormHasEmails(form: ContactEditorForm): boolean {
  return getEditorEmailOptions(form).length > 0
}

export function canSaveEditorForm(form: ContactEditorForm): boolean {
  return form.DisplayName.trim() !== '' || editorFormHasEmails(form)
}

function daysInMonth(month: number, year: number): number {
  if (month <= 0) {
    return 31
  }

  return new Date(year > 0 ? year : 2000, month, 0).getDate()
}

export function getBirthMonthSelectOptions(): ContactEditorSelectOption[] {
  const monthNames = Array.from({ length: 12 }, (_, index) =>
    new Date(2000, index, 1).toLocaleString(undefined, { month: 'long' }),
  )

  return [
    { text: t('COREWEBCLIENT/LABEL_MONTH'), value: 0 },
    ...monthNames.map((name, index) => ({ text: name, value: index + 1 })),
  ]
}

export function getBirthDaySelectOptions(month: number, year: number): ContactEditorSelectOption[] {
  const maxDay = daysInMonth(month, year)
  const options: ContactEditorSelectOption[] = [
    { text: t('COREWEBCLIENT/LABEL_DAY'), value: 0 },
  ]

  for (let day = 1; day <= maxDay; day += 1) {
    options.push({ text: String(day), value: day })
  }

  return options
}

export function getBirthYearSelectOptions(): ContactEditorSelectOption[] {
  const currentYear = new Date().getFullYear()
  const options: ContactEditorSelectOption[] = [
    { text: t('CONTACTSWEBCLIENT/LABEL_YEAR'), value: 0 },
  ]

  for (let year = currentYear; year >= currentYear - 100; year -= 1) {
    options.push({ text: String(year), value: year })
  }

  return options
}

export function editorPersonalSectionIsEmpty(form: ContactEditorForm): boolean {
  const personalEmail =
    form.PersonalEmail !== '' && form.PersonalEmail !== getEditorEmail(form)
      ? form.PersonalEmail
      : ''

  return (
    personalEmail +
      form.PersonalStreetAddress +
      form.PersonalCity +
      form.PersonalState +
      form.PersonalZipCode +
      form.PersonalCountry +
      form.PersonalWeb +
      form.PersonalFax +
      form.PersonalPhone +
      form.PersonalMobile
  ) === ''
}

export function editorBusinessSectionIsEmpty(form: ContactEditorForm): boolean {
  const businessEmail =
    form.BusinessEmail !== '' && form.BusinessEmail !== getEditorEmail(form)
      ? form.BusinessEmail
      : ''

  return (
    businessEmail +
      form.BusinessCompany +
      form.BusinessDepartment +
      form.BusinessJob +
      form.BusinessOffice +
      form.BusinessStreetAddress +
      form.BusinessCity +
      form.BusinessState +
      form.BusinessZipCode +
      form.BusinessCountry +
      form.BusinessWeb +
      form.BusinessFax +
      form.BusinessPhone
  ) === ''
}

export function editorOtherSectionIsEmpty(form: ContactEditorForm): boolean {
  const otherEmail =
    form.OtherEmail !== '' && form.OtherEmail !== getEditorEmail(form) ? form.OtherEmail : ''

  const birthdayEmpty =
    form.OtherBirthMonth === 0 || form.OtherBirthDay === 0 || form.OtherBirthYear === 0

  return otherEmail + form.OtherNotes === '' && birthdayEmpty
}

export interface ContactApiPayload {
  UUID: string
  PrimaryEmail: number
  PrimaryPhone: number
  PrimaryAddress: number
  FullName: string
  FirstName: string
  LastName: string
  NickName: string
  Storage: string
  Skype: string
  Facebook: string
  PersonalEmail: string
  PersonalAddress: string
  PersonalCity: string
  PersonalState: string
  PersonalZip: string
  PersonalCountry: string
  PersonalWeb: string
  PersonalFax: string
  PersonalPhone: string
  PersonalMobile: string
  BusinessEmail: string
  BusinessCompany: string
  BusinessJobTitle: string
  BusinessDepartment: string
  BusinessOffice: string
  BusinessAddress: string
  BusinessCity: string
  BusinessState: string
  BusinessZip: string
  BusinessCountry: string
  BusinessFax: string
  BusinessPhone: string
  BusinessWeb: string
  OtherEmail: string
  Notes: string
  ETag: string
  BirthDay: number
  BirthMonth: number
  BirthYear: number
  GroupUUIDs: string[]
  ViewEmail: string
  PublicPgpKey: string
  PgpEncryptMessages: boolean
  PgpSignMessages: boolean
}

export function buildContactApiPayload(form: ContactEditorForm): ContactApiPayload {
  return {
    UUID: form.UUID,
    PrimaryEmail: form.PrimaryEmail,
    PrimaryPhone: form.PrimaryPhone,
    PrimaryAddress: form.PrimaryAddress,
    FullName: form.DisplayName,
    FirstName: form.FirstName,
    LastName: form.LastName,
    NickName: form.NickName,
    Storage: form.Storage,
    Skype: form.Skype,
    Facebook: form.Facebook,
    PersonalEmail: form.PersonalEmail,
    PersonalAddress: form.PersonalStreetAddress,
    PersonalCity: form.PersonalCity,
    PersonalState: form.PersonalState,
    PersonalZip: form.PersonalZipCode,
    PersonalCountry: form.PersonalCountry,
    PersonalWeb: form.PersonalWeb,
    PersonalFax: form.PersonalFax,
    PersonalPhone: form.PersonalPhone,
    PersonalMobile: form.PersonalMobile,
    BusinessEmail: form.BusinessEmail,
    BusinessCompany: form.BusinessCompany,
    BusinessJobTitle: form.BusinessJob,
    BusinessDepartment: form.BusinessDepartment,
    BusinessOffice: form.BusinessOffice,
    BusinessAddress: form.BusinessStreetAddress,
    BusinessCity: form.BusinessCity,
    BusinessState: form.BusinessState,
    BusinessZip: form.BusinessZipCode,
    BusinessCountry: form.BusinessCountry,
    BusinessFax: form.BusinessFax,
    BusinessPhone: form.BusinessPhone,
    BusinessWeb: form.BusinessWeb,
    OtherEmail: form.OtherEmail,
    Notes: form.OtherNotes,
    ETag: form.ETag,
    BirthDay: form.OtherBirthDay,
    BirthMonth: form.OtherBirthMonth,
    BirthYear: form.OtherBirthYear,
    GroupUUIDs: [...form.GroupUUIDs],
    ViewEmail: getEditorEmail(form),
    PublicPgpKey: form.PublicPgpKey,
    PgpEncryptMessages: form.PgpEncryptMessages,
    PgpSignMessages: form.PgpSignMessages,
  }
}

export function resolveCreateContactStorage(selectedStorage: string): string {
  if (selectedStorage === 'all' || selectedStorage === 'group') {
    return 'personal'
  }

  return selectedStorage
}
