export const MAIL_VCARD_OBJECT_TYPE = 'Object/Aurora\\Modules\\Mail\\Classes\\Vcard'

export interface MailVcardAttachment {
  uid: string
  file: string
  name: string
  email: string
  exists: boolean
}
