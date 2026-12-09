import {
  MAIL_VCARD_OBJECT_TYPE,
  type MailVcardAttachment,
} from '../types/mailVcard'

export function parseMailVcardFromExtend(extend: unknown[]): MailVcardAttachment | null {
  for (const entry of extend) {
    if (!entry || typeof entry !== 'object') {
      continue
    }

    const data = entry as Record<string, unknown>

    if (data['@Object'] !== MAIL_VCARD_OBJECT_TYPE) {
      continue
    }

    return {
      uid: typeof data.Uid === 'string' ? data.Uid : '',
      file: typeof data.File === 'string' ? data.File : '',
      name: typeof data.Name === 'string' ? data.Name : '',
      email: typeof data.Email === 'string' ? data.Email : '',
      exists: data.Exists === true,
    }
  }

  return null
}
