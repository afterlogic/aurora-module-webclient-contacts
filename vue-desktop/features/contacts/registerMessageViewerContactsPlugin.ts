import { registerMessageViewerPaneController } from '@/features/mail/registerMessageViewerController'

import VcardAttachmentView from './components/VcardAttachmentView.vue'

export function registerContactsMessageViewerPlugin(): void {
  registerMessageViewerPaneController('ContactsVcard', 'BeforeMessageBody', VcardAttachmentView)
}
