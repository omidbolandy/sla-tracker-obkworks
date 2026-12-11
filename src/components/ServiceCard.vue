<script setup>
import { useLocale } from '../composables/useLocale'
import { getSampleDataLabel } from '../utils/sampleDataLabels'
const props = defineProps({
	service: {
		type: Object,
		required: true,
	},
})

const emit = defineEmits(['edit', 'delete'])
const { t } = useLocale()

function confirmDelete() {
	emit('delete', props.service)
}
</script>

<template>
	<article class="flex h-full flex-col rounded-md border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
		<div class="flex items-start justify-between gap-4">
			<div class="min-w-0">
				<h2 class="break-words text-lg font-semibold text-slate-950 dark:text-white">{{ getSampleDataLabel(service.name, t) }}</h2>
				<span class="mt-2 inline-flex rounded border border-sky-200 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-800 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300">
					{{ service.type }}
				</span>
			</div>
			<p class="shrink-0 text-right text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-200">
				{{ t('services.slaTarget').replace(' (%)', '') }}: {{ Number(service.slaTarget).toLocaleString(undefined, { maximumFractionDigits: 2 }) }}%
			</p>
		</div>

		<dl class="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
			<div class="flex items-center justify-between gap-4 text-sm">
				<dt class="text-slate-500 dark:text-slate-400">{{ t('services.contractStart') }}</dt>
				<dd class="font-medium text-slate-800 dark:text-slate-200">
					<time :datetime="service.contractStart">{{ service.contractStart }}</time>
				</dd>
			</div>
		</dl>

		<div class="mt-auto flex justify-end gap-2 pt-6">
			<button
				type="button"
				class="min-h-9 rounded border border-slate-300 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
				@click="emit('edit', service)"
			>
				{{ t('common.edit') }}
			</button>
			<button
				type="button"
				class="min-h-9 rounded border border-rose-200 px-3 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40"
				@click="confirmDelete"
			>
				{{ t('common.delete') }}
			</button>
		</div>
	</article>
</template>