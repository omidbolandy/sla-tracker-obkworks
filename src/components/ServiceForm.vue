<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useLocale } from '../composables/useLocale'
import { getSampleDataLabel, getSampleDataSourceLabel } from '../utils/sampleDataLabels'
import SelectControl from './SelectControl.vue'

const props = defineProps({
	service: {
		type: Object,
		default: null,
	},
})

const emit = defineEmits(['save', 'close'])
const serviceTypes = ['Server', 'Internet', 'VoIP', 'Camera', 'Other']
const validationMessage = ref('')
const { lang, t } = useLocale()
const form = reactive({
	name: '',
	type: '',
	slaTarget: '',
	contractStart: '',
})
const localizedName = computed({
	get: () => getSampleDataLabel(form.name, t),
	set: (value) => { form.name = getSampleDataSourceLabel(value, t) },
})

function toContractDateDisplay(value) {
	if (!value) return ''
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
	if (!match) return value
	return value
}

watch(
	() => [props.service, lang.value],
	([service]) => {
		form.name = service?.name ?? ''
		form.type = service?.type ?? ''
		form.slaTarget = service?.slaTarget ?? ''
		form.contractStart = toContractDateDisplay(service?.contractStart ?? '')
		validationMessage.value = ''
	},
	{ immediate: true },
)

function parseGregorianDate(value) {
	let year
	let month
	let day

	if (lang.value === 'fa') {
		const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
		if (match) {
			year = Number(match[1])
			month = Number(match[2])
			day = Number(match[3])
		} else return null
	} else {
		const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/)
		if (match) {
			year = Number(match[1])
			month = Number(match[2])
			day = Number(match[3])
		} else return null
	}
	const date = new Date(year, month - 1, day)

	if (
		year < 1950
		|| year > 2040
		|| date.getFullYear() !== year
		|| date.getMonth() !== month - 1
		|| date.getDate() !== day
	) return null

	return date
}

function submitForm() {
	const name = form.name.trim()
	if (!name || !form.type || form.slaTarget === '' || !form.contractStart) {
		validationMessage.value = t('services.validationRequired')
		return
	}

	const slaTarget = Math.min(100, Math.max(0, Number(form.slaTarget)))
	if (!Number.isFinite(slaTarget) || !parseGregorianDate(form.contractStart)) {
		validationMessage.value = t('services.validationSlaTarget')
		return
	}

	const contractDate = parseGregorianDate(form.contractStart)
	const contractStart = lang.value === 'fa'
		? `${contractDate.getFullYear()}-${String(contractDate.getMonth() + 1).padStart(2, '0')}-${String(contractDate.getDate()).padStart(2, '0')}`
		: form.contractStart

	emit('save', {
		name,
		type: form.type,
		slaTarget,
		contractStart,
	})
}
</script>

<template>
	<Transition name="modal" appear>
	<div
		class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
		@click.self="emit('close')"
		@keydown.esc="emit('close')"
	>
		<section
			role="dialog"
			aria-modal="true"
			aria-labelledby="service-form-title"
			class="my-auto w-full max-w-lg rounded-md border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
		>
			<header class="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
				<div>
					<h2 id="service-form-title" class="text-lg font-semibold text-slate-950 dark:text-white">
						{{ service ? t('common.edit') : t('services.addButton') }}
					</h2>
					<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ t('services.formDescription') }}</p>
				</div>
				<button
					type="button"
					class="grid size-9 shrink-0 place-items-center rounded text-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
					:aria-label="t('common.close')"
					@click="emit('close')"
				>
					&times;
				</button>
			</header>

			<form class="space-y-4 px-5 py-5 sm:px-6" @submit.prevent="submitForm">
				<div>
					<label for="service-name" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('services.name') }}</label>
					<input
						id="service-name"
						v-model="localizedName"
						name="name"
						type="text"
						required
						maxlength="100"
						autocomplete="off"
						class="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
					/>
				</div>

				<div>
					<label for="service-type" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('services.type') }}</label>
					<SelectControl>
						<select
							id="service-type"
							v-model="form.type"
							name="type"
							required
							class="min-h-11 w-full appearance-none rounded-md border border-slate-300 bg-white py-2 ps-3 pe-10 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
						>
							<option disabled value="">{{ t('services.selectType') }}</option>
							<option v-for="type in serviceTypes" :key="type" :value="type">{{ t(`services.types.${type}`) }}</option>
						</select>
					</SelectControl>
				</div>

				<div>
					<label for="service-sla-target" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('services.slaTarget') }}</label>
					<input
						id="service-sla-target"
						v-model="form.slaTarget"
						name="slaTarget"
						type="number"
						step="any"
						required
						aria-describedby="sla-target-hint"
						class="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
					/>
					<p id="sla-target-hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('services.targetHint') }}</p>
				</div>

				<div>
					<label for="service-contract-start" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('services.contractStart') }}</label>
					<input
						id="service-contract-start"
						v-model="form.contractStart"
						name="contractStart"
						type="date"
						min="1950-01-01"
						max="2040-12-31"
						dir="ltr"
						lang="en-CA"
						required
						aria-describedby="service-contract-start-hint"
						class="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
					/>
					<p id="service-contract-start-hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('calendar.dateHint') }}</p>
				</div>

				<p v-if="validationMessage" role="alert" class="text-sm font-medium text-rose-700 dark:text-rose-300">{{ validationMessage }}</p>

				<div class="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
					<button
						type="button"
						class="min-h-10 rounded border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
						@click="emit('close')"
					>
						{{ t('common.cancel') }}
					</button>
					<button
						type="submit"
						class="min-h-10 rounded bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
					>
						{{ service ? t('services.saveChanges') : t('services.addButton') }}
					</button>
				</div>
			</form>
		</section>
	</div>
	</Transition>
</template>