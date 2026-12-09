<script setup lang="ts">
import { useDnDProvider } from '@vue-dnd-kit/core'
import { computed } from 'vue'

import { t } from '@/commons/i18n/i18n'

import type { ContactsDragData } from '../types/contactsDragDrop'

const provider = useDnDProvider()

const count = computed(() => {
  for (const entity of provider.entities.draggingMap.values()) {
    const data = entity.data?.() as ContactsDragData | undefined

    if (data?.contactUuids) {
      return data.contactUuids.length
    }
  }

  return 0
})

const countLabel = computed(() =>
  t('CONTACTSWEBCLIENT/LABEL_DRAG_CONTACTS_PLURAL', { COUNT: String(count.value) }, undefined, count.value),
)
</script>

<template>
  <div class="aurora-drag-preview">
    <div class="aurora-drag-preview-content">
      <span class="aurora-drag-preview-count">{{ countLabel }}</span>
    </div>
  </div>
</template>
