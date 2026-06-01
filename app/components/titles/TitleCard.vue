<template>
  <UCard class="overflow-hidden">
    <div class="relative">
      <img
        v-if="title.posterUrl"
        :src="title.posterUrl"
        :alt="title.title"
        class="w-full h-48 object-cover"
      />
      <div v-else class="w-full h-48 bg-gray-800 flex items-center justify-center text-gray-600">
        No Poster
      </div>

      <span class="absolute top-2 right-2 bg-gray-900/80 text-xs px-2 py-1 rounded-full capitalize">
        {{ title.category }}
      </span>
    </div>

    <div class="p-3 space-y-2">
      <h3 class="font-semibold text-sm truncate">{{ title.title }}</h3>

      <div v-if="title.genres?.length" class="flex flex-wrap gap-1">
        <span v-for="genre in title.genres.slice(0, 3)" :key="genre"
          class="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full">
          {{ genre }}
        </span>
      </div>

      <div class="flex items-center gap-3 text-xs text-gray-400">
        <span v-if="title.averageUserRating" class="text-yellow-400">
          ★ {{ title.averageUserRating }}
          <span class="text-gray-500">({{ title.userRatingCount }})</span>
        </span>
        <span v-else class="text-gray-600">No ratings</span>

        <span v-if="title.releaseYear">{{ title.releaseYear }}</span>
      </div>

      <div v-if="currentUser" class="flex items-center gap-2 pt-2 border-t border-gray-800">
        <RatingInput
          :model-value="title.currentUserRating"
          @update:model-value="updateRating"
          :loading="updating"
        />

        <SeenStatusToggle
          :model-value="title.currentUserSeenStatus"
          @update:model-value="updateSeenStatus"
          :loading="updating"
        />

        <UButton
          v-if="title.currentUserHasSaved"
          color="gray"
          variant="ghost"
          size="2xs"
          icon="i-heroicons-x-mark"
          @click="handleRemoveState"
          :loading="removing"
        />
      </div>

      <div v-if="canDeleteGlobally" class="pt-2 border-t border-gray-800">
        <UButton color="red" variant="ghost" size="2xs" @click="handleDeleteGlobal" :loading="deleting">
          Delete (Global)
        </UButton>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import type { SafeUser } from '~/shared/types/auth'

const props = defineProps<{
  title: any
  currentUser: SafeUser | null
}>()

const emit = defineEmits<{
  updated: []
  deleted: []
}>()

const { updateState, removeState, deleteTitle } = useTitles()

const updating = ref(false)
const removing = ref(false)
const deleting = ref(false)

const canDeleteGlobally = computed(() => {
  if (!props.currentUser) return false
  if (props.currentUser.role === 'admin') return true
  return props.title.createdByUserId === props.currentUser.id
})

async function updateRating(val: number | null) {
  updating.value = true
  try {
    await updateState(props.title.id, { userRating: val })
    emit('updated')
  } catch {}
  updating.value = false
}

async function updateSeenStatus(val: string) {
  updating.value = true
  try {
    await updateState(props.title.id, { seenStatus: val })
    emit('updated')
  } catch {}
  updating.value = false
}

async function handleRemoveState() {
  removing.value = true
  try {
    await removeState(props.title.id)
    emit('updated')
  } catch {}
  removing.value = false
}

async function handleDeleteGlobal() {
  if (!confirm('Delete this global title? All user states will be removed.')) return
  deleting.value = true
  try {
    await deleteTitle(props.title.id)
    emit('deleted')
  } catch {}
  deleting.value = false
}
</script>
