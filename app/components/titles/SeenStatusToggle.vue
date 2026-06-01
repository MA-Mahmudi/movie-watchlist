<template>
  <button
    @click="toggle"
    :disabled="loading"
    class="text-xs px-2 py-1 rounded-full border transition-colors"
    :class="modelValue === 'seen'
      ? 'bg-green-900/50 border-green-700 text-green-400'
      : 'bg-gray-800 border-gray-700 text-gray-500 hover:border-gray-500'"
  >
    {{ modelValue === 'seen' ? 'Seen' : 'Not Seen' }}
  </button>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function toggle() {
  emit('update:modelValue', props.modelValue === 'seen' ? 'not_seen' : 'seen')
}
</script>
