<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLocale } from '../composables/useLocale'

const route = useRoute()
const { t } = useLocale()
const progress = ref(0)
const isVisible = ref(false)
const circumference = 2 * Math.PI * 20

function updateProgress() {
	const maxScroll = document.documentElement.scrollHeight - window.innerHeight
	const scrollY = window.scrollY

	if (maxScroll <= 0 || scrollY <= 0) {
		progress.value = 0
		isVisible.value = false
		return
	}

	progress.value = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100))
	isVisible.value = true
}

function scrollToTop() {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		window.scrollTo(0, 0)
		return
	}

	window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(() => route.fullPath, () => nextTick(updateProgress), { flush: 'post' })

onMounted(() => {
	window.addEventListener('scroll', updateProgress, { passive: true })
	window.addEventListener('resize', updateProgress, { passive: true })
	updateProgress()
})

onBeforeUnmount(() => {
	window.removeEventListener('scroll', updateProgress)
	window.removeEventListener('resize', updateProgress)
})
</script>

<template>
	<button
		v-if="isVisible"
		type="button"
		:aria-label="t('common.backToTop')"
		:title="t('common.backToTop')"
		:class="route.path === '/workspace' ? 'bottom-10 md:bottom-24 xl:bottom-10' : 'bottom-10 md:bottom-24 xl:bottom-10'"
		class="fixed end-6 z-30 grid size-14 place-items-center rounded-full border border-slate-700 bg-slate-900 text-sky-300 shadow-lg shadow-slate-950/15 transition-[color,background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 motion-reduce:transition-none"
		@click="scrollToTop"
	>
		<svg class="pointer-events-none absolute inset-0 -rotate-90" viewBox="0 0 48 48" fill="none" aria-hidden="true">
			<circle cx="24" cy="24" r="20" stroke-width="2.5" class="stroke-slate-200 dark:stroke-slate-700" />
			<circle
				cx="24"
				cy="24"
				r="20"
				stroke-width="2.5"
				stroke-linecap="round"
				stroke-dasharray="125.664"
				:stroke-dashoffset="circumference * (1 - progress / 100)"
				class="stroke-sky-600 transition-[stroke-dashoffset] duration-150 dark:stroke-sky-400 motion-reduce:transition-none"
			/>
		</svg>
		<svg class="pointer-events-none size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M12 19V5m-7 7 7-7 7 7" />
		</svg>
	</button>
</template>