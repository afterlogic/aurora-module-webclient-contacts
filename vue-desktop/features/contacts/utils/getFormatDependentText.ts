import { t } from '@/commons/i18n/i18n'

export function getFormatDependentText(
  langConstantName: string,
  importExportFormats: unknown[],
): string {
  const formats = importExportFormats
    .filter((format): format is string => typeof format === 'string' && format.trim() !== '')
    .map((format) => format.toUpperCase())

  if (formats.length === 0) {
    return ''
  }

  if (formats.length === 1) {
    return t(`CONTACTSWEBCLIENT/${langConstantName}_SINGLE_EXT`, {
      EXTENSION: formats[0] ?? '',
    })
  }

  const lastExtension = formats[formats.length - 1] ?? ''
  const extensions = formats.slice(0, -1).join(', ')

  return t(`CONTACTSWEBCLIENT/${langConstantName}_PLURAL_EXT`, {
    EXTENSIONS: extensions,
    LASTEXTENSION: lastExtension,
  })
}
