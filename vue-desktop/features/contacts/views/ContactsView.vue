<script setup lang="ts">
import { computed, provide, watch } from 'vue'
import { useRouter } from 'vue-router'
import { DnDProvider } from '@vue-dnd-kit/core'

import AppLayout from '@/commons/components/AppLayout.vue'
import AppSplitPanels from '@/commons/components/AppSplitPanels.vue'
import { t } from '@/commons/i18n/i18n'
import ContactsFloatingDragPreview from '@/features/contacts/components/ContactsFloatingDragPreview.vue'
import ContactsGroupsPanel from '@/features/contacts/components/ContactsGroupsPanel.vue'
import ContactsListPanel from '@/features/contacts/components/ContactsListPanel.vue'
import ContactsViewerPanel from '@/features/contacts/components/ContactsViewerPanel.vue'
import { contactsDragDropKey } from '@/features/contacts/composables/contactsDragDropContext'
import { contactsListPanelKey } from '@/features/contacts/composables/contactsListPanelContext'
import { contactsListToolbarKey } from '@/features/contacts/composables/contactsListToolbarContext'
import { useContactsDragDrop } from '@/features/contacts/composables/useContactsDragDrop'
import { useContactsHotkeys } from '@/features/contacts/composables/useContactsHotkeys'
import { useContactsListPanel } from '@/features/contacts/composables/useContactsListPanel'
import { useContactsListToolbar } from '@/features/contacts/composables/useContactsListToolbar'
import { useContactsRoute } from '@/features/contacts/composables/useContactsRoute'
import { useContactsSettings } from '@/features/contacts/composables/useContactsSettings'
import { registerMailWebclientComposeApi } from '@/features/mail-compose/utils/composePublicApi'

useContactsSettings()

const router = useRouter()
registerMailWebclientComposeApi(router)

const listPanel = useContactsListPanel()
const dragDrop = useContactsDragDrop(listPanel)
provide(contactsListPanelKey, listPanel)
provide(contactsDragDropKey, dragDrop)

const listToolbar = useContactsListToolbar(listPanel)
provide(contactsListToolbarKey, listToolbar)

useContactsHotkeys(listPanel, {
  onDelete: () => listToolbar.onDeleteClick(),
  isCheckedOrSelected: listToolbar.isCheckedOrSelected,
})

const { storageClass } = useContactsRoute()

const screenClass = computed(() => ['ContactsLayout', storageClass.value])

watch(
  () => t('CONTACTSWEBCLIENT/HEADING_BROWSER_TAB'),
  (title) => {
    document.title = title
  },
  { immediate: true },
)
</script>

<template>
  <DnDProvider preview-to="body">
    <AppLayout :screen-class="screenClass">
      <AppSplitPanels storage-prefix="aurora_contacts_" :sizes="[20, 20, 60]">
        <template #panel-1>
          <ContactsGroupsPanel />
        </template>

        <template #panel-2>
          <ContactsListPanel />
        </template>

        <template #panel-3>
          <ContactsViewerPanel />
        </template>
      </AppSplitPanels>
    </AppLayout>
    <template #preview>
      <ContactsFloatingDragPreview />
    </template>
  </DnDProvider>
</template>
