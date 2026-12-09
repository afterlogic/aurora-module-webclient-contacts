<script setup lang="ts">
import { useDnDProvider } from '@vue-dnd-kit/core'
import { computed, type CSSProperties } from 'vue'

import ContactsDragPreview from './ContactsDragPreview.vue'

const dndProvider = useDnDProvider()

const isDragging = computed(() => dndProvider.state.value === 'dragging')

const previewStyle = computed((): CSSProperties => {
  const pointer = dndProvider.pointer.value

  if (!isDragging.value || pointer == null) {
    return {}
  }

  return {
    '--drag-preview-x': `${pointer.current.x}px`,
    '--drag-preview-y': `${pointer.current.y}px`,
  }
})
</script>

<template>
  <ContactsDragPreview v-if="isDragging" :style="previewStyle" />
</template>
