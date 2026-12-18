<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useServicesStore } from '../stores/services'
import { useLocale } from '../composables/useLocale'
import { getSampleDataLabel, getSampleDataSourceLabel } from '../utils/sampleDataLabels'
import SelectControl from './SelectControl.vue'

const props = defineProps({
	incident: {
		type: Object,
		default: null,
	},
})

const emit = defineEmits(['save', 'close'])
const servicesStore = useServicesStore()
const validationMessage = ref('')
const { t } = useLocale()
const form = reactive({
	serviceId: '',
	startDate: '',
	startTime: '',
	endDate: '',
	endTime: '',
	reason: '',
})

const serviceOptions = computed(() => {
	const services = servicesStore.services.map((service) => ({
		...service,
		name: getSampleDataLabel(service.name, t),
	}))
	const serviceStillExists = services.some((service) => service.id === props.incident?.serviceId)

	if (props.incident?.serviceId && !serviceStillExists) {
		services.push({ id: props.incident.serviceId, name: t('incidents.deletedService') })
	}

	return services
})
const localizedReason = computed({
	get: () => getSampleDataLabel(form.reason, t),
	set: (value) => { form.reason = getSampleDataSourceLabel(value, t) },
})

function toDateTimeParts(value) {
	if (!value) return { date: '', time: '' }
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return { date: '', time: '' }

	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	const hours = String(date.getHours()).padStart(2, '0')
	const minutes = String(date.getMinutes()).padStart(2, '0')

	return { date: `${year}-${month}-${day}`, time: `${hours}:${minutes}` }
}

watch(
	() => props.incident,
	(incident) => {
		form.serviceId = incident?.serviceId ?? ''
		const start = toDateTimeParts(incident?.startTime)
		const end = toDateTimeParts(incident?.endTime)
		form.startDate = start.date
		form.startTime = start.time
		form.endDate = end.date
		form.endTime = end.time
		form.reason = incident?.reason ?? ''
		validationMessage.value = ''
	},
	{ immediate: true },
)

function clampIncidentDate(event, field) {
	const input = event.target
	const match = /^(\d{4})([-]?)(.*)$/.exec(input.value)
	if (!match) return

	const year = Number(match[1])
	if (year < 1950 || year > 2040) {
		const clampedYear = String(Math.min(2040, Math.max(1950, year)))
		const suffix = match[2] ? `${match[2]}${match[3]}` : ''
		const clampedValue = `${clampedYear}${suffix}`
		form[field] = clampedValue
		input.value = clampedValue
	}
}

function parseGregorianDateTime(dateValue, timeValue) {
	const dateMatch = /^\d{4}-\d{2}-\d{2}$/.exec(dateValue)
	const timeMatch = /^\d{2}:\d{2}$/.exec(timeValue)
	if (!dateMatch || !timeMatch) return null

	const [year, month, day] = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})$/).slice(1).map(Number)
	const [hour, minute] = timeValue.match(/^(\d{2}):(\d{2})$/).slice(1).map(Number)
	const date = new Date(year, month - 1, day, hour, minute)

	if (
		year < 1950
		|| year > 2040
		|| date.getFullYear() !== year
		|| date.getMonth() !== month - 1
		|| date.getDate() !== day
		|| date.getHours() !== hour
		|| date.getMinutes() !== minute
	) return null

	return date
}

function submitForm() {
	if (!form.serviceId || !form.startDate || !form.startTime || !form.endDate || !form.endTime) {
		validationMessage.value = t('incidents.validationRequired')
		return
	}

	const start = parseGregorianDateTime(form.startDate, form.startTime)
	const end = parseGregorianDateTime(form.endDate, form.endTime)
	if (!start || !end) {
		validationMessage.value = t('incidents.validationDates')
		return
	}

	const duration = Math.round((end - start) / 60000)
	if (end <= start || duration <= 0) {
		validationMessage.value = t('incidents.validationOrder')
		return
	}

	const latestAllowedTime = new Date()
	latestAllowedTime.setMonth(latestAllowedTime.getMonth() + 6)
	if (start > latestAllowedTime || end > latestAllowedTime) {
		validationMessage.value = t('incidents.validationFuture')
		return
	}

	emit('save', {
		serviceId: form.serviceId,
		startTime: start.toISOString(),
		endTime: end.toISOString(),
		duration,
		reason: form.reason.trim(),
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
			aria-labelledby="incident-form-title"
			class="my-auto w-full max-w-lg rounded-md border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
		>
			<header class="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
				<div>
					<h2 id="incident-form-title" class="text-lg font-semibold text-slate-950 dark:text-white">
						{{ incident ? t('common.edit') : t('incidents.addButton') }}
					</h2>
					<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ t('incidents.formDescription') }}</p>
				</div>
				<button
					type="button"
					class="grid size-9 shrink-0 place-items-center rounded text-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
					aria-label="Close dialog"
					@click="emit('close')"
				>
					&times;
				</button>
			</header>

			<form class="space-y-4 px-5 py-5 sm:px-6" @submit.prevent="submitForm">
				<div>
					<label for="incident-service" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('incidents.service') }}</label>
					<SelectControl>
						<select
							id="incident-service"
							v-model="form.serviceId"
							name="serviceId"
							required
							:disabled="serviceOptions.length === 0"
							class="min-h-11 w-full appearance-none rounded-md border border-slate-300 bg-white py-2 ps-3 pe-10 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20 dark:disabled:bg-slate-800"
						>
							<option disabled value="">{{ t('incidents.selectService') }}</option>
							<option v-for="service in serviceOptions" :key="service.id" :value="service.id">
								{{ service.name }}
							</option>
						</select>
					</SelectControl>
					<p v-if="!serviceOptions.length" class="mt-2 text-sm text-slate-600 dark:text-slate-400">
						Add a service before logging an incident.
						<RouterLink to="/workspace#services" class="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400">Go to Services</RouterLink>
					</p>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<div>
						<p class="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('incidents.start') }}</p>
						<div class="grid grid-cols-1 gap-2">
							<div>
								<label for="incident-start-date" class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t('incidents.startDate') }}</label>
								<input
									id="incident-start-date" min="1950-01-01" max="2040-12-31"
@input="clampIncidentDate($event, 'startDate')"
									v-model="form.startDate"
									name="startDate"
									type="date"
									dir="ltr"
									lang="en-CA"
									required
									aria-describedby="incident-start-hint"
									class="min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:[color-scheme:dark] dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
								/>
							</div>
							<div>
								<label for="incident-start-time" class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t('incidents.startTime') }}</label>
								<input
									id="incident-start-time"
									v-model="form.startTime"
									name="startTime"
									type="time"
									step="60"
									dir="ltr"
									lang="en-CA"
									required
									aria-describedby="incident-start-hint"
									class="min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:[color-scheme:dark] dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
								/>
							</div>
						</div>
						<p id="incident-start-hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('calendar.dateTimeHint') }}</p>
					</div>
					<div>
						<p class="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('incidents.end') }}</p>
						<div class="grid grid-cols-1 gap-2">
							<div>
								<label for="incident-end-date" class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t('incidents.endDate') }}</label>
								<input
									id="incident-end-date" min="1950-01-01" max="2040-12-31"
@input="clampIncidentDate($event, 'endDate')"
									v-model="form.endDate"
									name="endDate"
									type="date"
									dir="ltr"
									lang="en-CA"
									required
									aria-describedby="incident-end-hint"
									class="min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:[color-scheme:dark] dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
								/>
							</div>
							<div>
								<label for="incident-end-time" class="mb-1 block text-xs text-slate-500 dark:text-slate-400">{{ t('incidents.endTime') }}</label>
								<input
									id="incident-end-time"
									v-model="form.endTime"
									name="endTime"
									type="time"
									step="60"
									dir="ltr"
									lang="en-CA"
									required
									aria-describedby="incident-end-hint"
									class="min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:[color-scheme:dark] dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
								/>
							</div>
						</div>
						<p id="incident-end-hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('calendar.dateTimeHint') }}</p>
					</div>
				</div>

				<div>
					<label for="incident-reason" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('incidents.reason') }} <span class="font-normal text-slate-500 dark:text-slate-400">({{ t('incidents.optional') }})</span></label>
					<textarea
						id="incident-reason"
						v-model="localizedReason"
						name="reason"
						rows="3"
						maxlength="500"
						class="w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
					></textarea>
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
						:disabled="!serviceOptions.length"
						class="min-h-10 rounded bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
					>
						{{ incident ? t('common.save') : t('incidents.addButton') }}
					</button>
				</div>
			</form>
		</section>
	</div>
	</Transition>
</template>