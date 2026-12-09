export function isAllowedImportFileExtension(
  fileName: string,
  importExportFormats: unknown[],
): boolean {
  const formats = importExportFormats
    .filter((format): format is string => typeof format === 'string' && format.trim() !== '')
    .map((format) => format.toLowerCase())

  if (formats.length === 0) {
    return false
  }

  const normalizedFileName = fileName.toLowerCase()

  return formats.some((format) => normalizedFileName.endsWith(format))
}

export function buildImportAcceptAttribute(importExportFormats: unknown[]): string {
  return importExportFormats
    .filter((format): format is string => typeof format === 'string' && format.trim() !== '')
    .map((format) => `.${format.toLowerCase()}`)
    .join(',')
}
