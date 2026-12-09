<script setup lang="ts">
import { makeDraggable } from '@vue-dnd-kit/core'
import { useTemplateRef } from 'vue'

import { t } from '@/commons/i18n/i18n'

import { CONTACTS_DND_GROUP } from '../config/dragDrop'
import { injectContactsDragDrop } from '../composables/contactsDragDropContext'
import type { ContactListItemView } from '../types/contactListItem'
import { getContactInitials } from '../utils/getContactInitials'

const props = defineProps<{
  contact: ContactListItemView
  selectedStorage: string
  isOpenPgpEnabled: boolean
  showStorageIndicator: boolean
}>()

const emit = defineEmits<{
  click: [contactUuid: string, event: MouseEvent]
  'checkbox-click': [contactUuid: string, event: MouseEvent]
}>()

const { prepareDragContact, finishDragContact, buildDragData } = injectContactsDragDrop()
const itemRef = useTemplateRef<HTMLElement>('itemRef')

makeDraggable(itemRef, {
  id: props.contact.UUID,
  groups: [CONTACTS_DND_GROUP],
  dragHandle: '.dragHandle',
  // Require movement before drag so a plain click (checkbox / open) is not treated as drag start.
  // Without this, pointerdown immediately checks the contact via prepareDragContact, then the
  // checkbox click toggles it back off — selection appears to flash and reset.
  activation: { distance: 20 },
  data: () => buildDragData(),
  events: {
    onSelfDragStart: () => {
      prepareDragContact(props.contact.UUID)
    },
    onSelfDragEnd: () => {
      finishDragContact()
    },
    onSelfDragCancel: () => {
      finishDragContact()
    },
  },
})
</script>

<template>
  <div
    ref="itemRef"
    class="item nosubject dragHandle"
    data-test-id="contacts-item"
    :class="{
      checked: contact.checked,
      selected: contact.selected,
      noname: contact.Name === '',
      noemail: contact.Email === '',
    }"
    @click="emit('click', contact.UUID, $event)"
  >
    <div class="item_content">
      <span class="controls">
        <span
          class="custom_checkbox"
          data-test-id="contacts-item-checkbox"
          :class="{ checked: contact.checked }"
          @pointerdown.stop
          @click="emit('checkbox-click', contact.UUID, $event)"
        >
          <span class="icon" :data-initials="getContactInitials(contact)"></span>
        </span>
      </span>
      <span class="data fadeout">
        <span
          v-if="showStorageIndicator"
          class="group"
          :class="{ team: contact.IsTeam, personal: !contact.IsTeam }"
        ></span>
        <span
          v-if="isOpenPgpEnabled && contact.HasPgpPublicKey"
          class="key"
        ></span>
        <span v-if="contact.ItsMe" class="me">{{ t('CONTACTSWEBCLIENT/LABEL_ITS_ME') }}</span>
        <span v-if="contact.Name !== ''" class="name">{{ contact.Name }}</span>
        <span v-else class="name">{{ t('CONTACTSWEBCLIENT/LABEL_NO_NAME') }}</span>
        <span v-if="contact.Email !== ''" class="email">{{ contact.Email }}</span>
        <span v-else class="email">{{ t('CONTACTSWEBCLIENT/LABEL_NO_EMAIL') }}</span>
      </span>
      <div class="separator"></div>
    </div>
  </div>
</template>
