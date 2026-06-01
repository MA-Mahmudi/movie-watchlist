<template>
  <div class="flex items-center gap-1">
    <button
      v-for="star in 10"
      :key="star"
      @click="toggleRating(star)"
      :disabled="loading"
      class="text-sm transition-colors"
      :class="star <= currentDisplay ? 'text-yellow-400' : 'text-gray-700 hover:text-gray-500'"
    >
      ★
    </button>
    <button
      v-if="modelValue"
      @click="$emit('update:modelValue', null)"
      class="text-xs text-gray-600 hover:text-gray-400 ml-1"
    >
      ✕
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: number | null
  loading?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
}>()

const hoveredStar = ref(0)

const currentDisplay = computed(() => hoveredStar.value || props.modelValue || 0)

function toggleRating(star: number) {
  if (props.modelValue === star) {
    emit('update:modelValue', null)
  } else {
    emit('update:modelValue', star)
  }
}
</script>
