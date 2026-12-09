import type { ContactDetail } from '../types/contactDetail'

export interface ContactsViewerCustomCommand {
  id: string
  textKey: string
  cssClass: string
  isVisible: (contact: ContactDetail) => boolean
  onClick: (contact: ContactDetail) => void
}

const customCommands: ContactsViewerCustomCommand[] = []

export function registerContactsViewerCustomCommand(
  command: ContactsViewerCustomCommand,
): void {
  if (customCommands.some((entry) => entry.id === command.id)) {
    return
  }

  customCommands.push(command)
}

export function getContactsViewerCustomCommands(): ContactsViewerCustomCommand[] {
  return customCommands
}

export function getVisibleContactsViewerCustomCommands(
  contact: ContactDetail,
): ContactsViewerCustomCommand[] {
  return customCommands.filter((command) => command.isVisible(contact))
}
