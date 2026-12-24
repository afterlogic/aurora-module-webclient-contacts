<script setup lang="ts">
import ContactCardsHost from '@/commons/components/ContactCardsHost.vue'
import { provideContactCards } from '@/commons/composables/useContactCards'
import { isAppModuleConfigured } from '@/commons/utils/appModules'
import { setGlobalContactCards } from '@/features/contacts/utils/contactCardsPublicBridge'
import { isContactsWebclientApiRegistered } from '@/features/contacts/utils/contactsPublicApi'

const showGlobalContactCards =
  isContactsWebclientApiRegistered() && isAppModuleConfigured('contacts')


if (showGlobalContactCards) {
  setGlobalContactCards(
    provideContactCards({
      composeMessageToAddresses: (fullEmail) => {
        void window.MailWebclientComposeApi?.composeMessageToAddresses(fullEmail)
      },
    }),
  )
}
</script>

<template>
  <ContactCardsHost v-if="showGlobalContactCards" />
</template>
