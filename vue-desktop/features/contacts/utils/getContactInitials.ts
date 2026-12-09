export function getContactInitials(contact: { Name: string; Email: string }): string {
  const name = contact.Name.trim()

  if (name !== '') {
    const words = name.split(/\s+/)

    if (words.length === 1) {
      return words[0]?.slice(0, 2) ?? ''
    }

    if (words.length > 1) {
      const first = words[0] ?? ''
      const second = words[1] ?? ''

      return `${first[0] ?? ''}${second[0] ?? ''}`
    }
  }

  const email = contact.Email.trim()

  if (email !== '') {
    return email.slice(0, 2)
  }

  return ''
}
