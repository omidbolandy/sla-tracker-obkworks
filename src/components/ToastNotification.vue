<script setup>
import { onBeforeUnmount, watch } from 'vue'

const props = defineProps({
	message: { type: String, default: '' },
	type: { type: String, default: 'success' },
	visible: { type: Boolean, default: false },
})

const emit = defineEmits(['close'])
let timer = null

function clearTimer() {
	if (timer) clearTimeout(timer)
}

watch(() => props.visible, (visible) => {
	clearTimer()
	if (visible) timer = setTimeout(() => emit('close'), 3000)
}, { immediate: true })

onBeforeUnmount(clearTimer)
</script>

<template>
	<Transition name="toast">
		<div
			v-if="visible"
			role="status"
			class="fixed bottom-4 end-4 z-[60] max-w-[calc(100vw-2rem)] rounded-md border px-4 py-3 text-sm font-medium shadow-lg"
			:class="type === 'error'
				? 'border-red-300 bg-red-600 text-white dark:border-red-800'
				: 'border-green-300 bg-green-600 text-white dark:border-green-800'"
		>
			{{ message }}
		</div>
	</Transition>
</template>
