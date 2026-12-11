<script setup>
import { computed, ref } from 'vue'
import IncidentForm from '../components/IncidentForm.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'
import SelectControl from '../components/SelectControl.vue'
import ToastNotification from '../components/ToastNotification.vue'
import { useLocale } from '../composables/useLocale'
import { useIncidentsStore } from '../stores/incidents'
import { useServicesStore } from '../stores/services'
import { getSampleDataLabel } from '../utils/sampleDataLabels'

const props = defineProps({
	embedded: {
		type: Boolean,
		default: false,
	},
})

const incidentsStore = useIncidentsStore()
const servicesStore = useServicesStore()
const isFormOpen = ref(false)
const editingIncident = ref(null)
const incidentPendingDelete = ref(null)
const selectedServiceId = ref('')
const selectedMonth = ref('')
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('success')
const { lang, t } = useLocale()

function showToast(message, type = 'success') {
	toastMessage.value = message
	toastType.value = type
	toastVisible.value = true
}

const serviceNames = computed(() => new Map(servicesStore.services.map((service) => [
	service.id,
	getSampleDataLabel(service.name, t),
])))

const serviceFilterOptions = computed(() => {
	const activeServiceIds = new Set(servicesStore.services.map((service) => service.id))
	const deletedServices = [...new Set(incidentsStore.incidents.map((incident) => incident.serviceId))]
		.filter((serviceId) => serviceId && !activeServiceIds.has(serviceId))
		.map((serviceId) => ({
			id: serviceId,
			name: `Deleted service (${serviceId.slice(0, 8)})`,
		}))

	return [
		...servicesStore.services.map((service) => ({
			...service,
			name: getSampleDataLabel(service.name, t),
		})),
		...deletedServices,
	]
})

const filteredIncidents = computed(() => incidentsStore.incidents
	.filter((incident) => !selectedServiceId.value || incident.serviceId === selectedServiceId.value)
	.filter((incident) => !selectedMonth.value || getMonthValue(incident.startTime) === selectedMonth.value)
	.sort((first, second) => new Date(second.startTime) - new Date(first.startTime)))

function getMonthValue(value) {
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return ''

	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatMonth(value) {
	const [year, month] = value.split('-').map(Number)
	if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return ''

	return new Intl.DateTimeFormat(lang.value === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US', {
		month: 'long',
		year: 'numeric',
	}).format(new Date(year, month - 1, 1))
}

function stepSelectedMonth(offset) {
	const base = selectedMonth.value
		? new Date(Number(selectedMonth.value.slice(0, 4)), Number(selectedMonth.value.slice(-2)) - 1, 1)
		: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
	const date = new Date(base.getFullYear(), base.getMonth() + offset, 1)
	selectedMonth.value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function formatDateTime(value) {
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return 'Invalid date'

	return new Intl.DateTimeFormat('en-US', {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(date)
}

function serviceName(serviceId) {
	return serviceNames.value.get(serviceId) ?? 'Deleted service'
}

function openAddForm() {
	editingIncident.value = null
	isFormOpen.value = true
}

function openEditForm(incident) {
	editingIncident.value = incident
	isFormOpen.value = true
}

function closeForm() {
	isFormOpen.value = false
	editingIncident.value = null
}

function saveIncident(incidentData) {
	try {
		if (editingIncident.value) {
			incidentsStore.editIncident(editingIncident.value.id, incidentData)
			showToast(t('toast.incidentEdited'))
		} else {
			incidentsStore.addIncident(incidentData)
			showToast(t('toast.incidentAdded'))
		}
		closeForm()
	} catch {
		showToast(t('common.confirm'), 'error')
	}
}

function confirmDelete(incident) {
	incidentPendingDelete.value = incident
}

function deletePendingIncident() {
	if (!incidentPendingDelete.value) return

	try {
		incidentsStore.deleteIncident(incidentPendingDelete.value.id)
		showToast(t('toast.incidentDeleted'))
	} catch {
		showToast(t('common.confirm'), 'error')
	}

	incidentPendingDelete.value = null
}

defineExpose({ openAddForm })
</script>

<template>
	<section id="incidents" aria-labelledby="incidents-heading">
		<header class="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('incidents.downtimeRecords') }}</p>
				<h1 v-if="!props.embedded" id="incidents-heading" class="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{{ t('incidents.title') }}</h1>
				<h2 v-else id="incidents-heading" class="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{{ t('incidents.title') }}</h2>
				<p class="mt-2 text-sm text-slate-600 dark:text-slate-400">
					{{ incidentsStore.incidents.length }} {{ t('incidents.recorded') }}
				</p>
			</div>
			<button
				type="button"
				:disabled="!servicesStore.services.length"
				class="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-md bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 sm:self-auto"
				:class="{ 'cursor-not-allowed opacity-50': !servicesStore.services.length }"
				@click="openAddForm"
			>
				<span aria-hidden="true" class="text-lg leading-none">+</span>
				{{ t('incidents.addButton') }}
			</button>
		</header>
		<p v-if="!servicesStore.services.length" class="mt-4 rounded-md border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
			{{ t('incidents.addServiceFirst') }}
			<RouterLink to="/workspace#services" class="font-semibold underline underline-offset-2">{{ t('services.addFirst') }}</RouterLink>
		</p>

		<div class="mt-5 flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-end">
			<div class="w-full sm:max-w-xs">
				<label for="incident-service-filter" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('incidents.filterService') }}</label>
				<SelectControl>
					<select
						id="incident-service-filter"
						v-model="selectedServiceId"
						class="min-h-10 w-full appearance-none rounded-md border border-slate-300 bg-white py-2 ps-3 pe-10 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20"
					>
						<option value="">{{ t('incidents.allServices') }}</option>
						<option v-for="service in serviceFilterOptions" :key="service.id" :value="service.id">{{ service.name }}</option>
					</select>
				</SelectControl>
				<p aria-hidden="true" class="mt-1 h-4"></p>
			</div>
			<div class="w-full sm:max-w-xs">
				<label id="incident-month-filter-label" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('incidents.filterMonth') }}</label>
				<div
					id="incident-month-filter"
					role="group"
					aria-labelledby="incident-month-filter-label"
					aria-describedby="incident-month-filter-hint"
					class="flex min-h-10 items-stretch overflow-hidden rounded-md border border-slate-300 bg-white text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
				>
					<div class="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3 py-1" aria-live="polite">
						<span class="truncate font-medium">{{ selectedMonth ? formatMonth(selectedMonth) : t('incidents.allMonths') }}</span>
						<span v-if="selectedMonth" dir="ltr" class="text-xs tabular-nums text-slate-500 dark:text-slate-400">
							{{ selectedMonth }} · {{ t('calendar.gregorian') }}
						</span>
					</div>
					<div class="flex shrink-0 border-s border-slate-200 dark:border-slate-700">
						<button
							type="button"
							:aria-label="t('workspace.nextReportMonth')"
							:title="t('workspace.nextReportMonth')"
							class="grid w-9 place-items-center text-slate-600 transition-colors hover:bg-slate-100 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600 dark:text-slate-300 dark:hover:bg-slate-800"
							@click="stepSelectedMonth(1)"
						>
							<svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
								<path fill-rule="evenodd" d="M5.22 12.53a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 1 1-1.06 1.06L10 8.28l-3.72 3.72a.75.75 0 0 1-1.06 0Z" clip-rule="evenodd" />
							</svg>
						</button>
						<button
							type="button"
							:aria-label="t('workspace.previousReportMonth')"
							:title="t('workspace.previousReportMonth')"
							class="grid w-9 place-items-center border-s border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
							@click="stepSelectedMonth(-1)"
						>
							<svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
								<path fill-rule="evenodd" d="M14.78 7.47a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 1 1 1.06-1.06L10 11.19l3.72-3.72a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd" />
							</svg>
						</button>
					</div>
				</div>
				<p id="incident-month-filter-hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('calendar.monthHint') }}</p>
			</div>
			<button
				v-if="selectedMonth || selectedServiceId"
				type="button"
				class="min-h-10 self-start rounded px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:self-end"
				@click="selectedMonth = ''; selectedServiceId = ''"
			>
				{{ t('incidents.clearFilters') }}
			</button>
			<p class="text-sm text-slate-500 dark:text-slate-400 sm:ml-auto">{{ filteredIncidents.length }} {{ t('incidents.shown') }}</p>
		</div>

		<div v-if="filteredIncidents.length" class="mt-5">
			<div class="hidden overflow-x-auto rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block">
				<table class="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
					<thead class="bg-slate-50 dark:bg-slate-950/60">
						<tr class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400" :class="lang === 'fa' ? 'text-right' : 'text-left'">
							<th scope="col" class="px-4 py-3">{{ t('incidents.service') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('incidents.start') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('incidents.end') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('incidents.duration') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('incidents.reason') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('incidents.actions') }}</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
						<tr v-for="incident in filteredIncidents" :key="incident.id" class="text-sm text-slate-700 dark:text-slate-300">
							<td class="whitespace-nowrap px-4 py-4 font-medium text-slate-900 dark:text-white">{{ serviceName(incident.serviceId) }}</td>
							<td class="whitespace-nowrap px-4 py-4">{{ formatDateTime(incident.startTime) }}</td>
							<td class="whitespace-nowrap px-4 py-4">{{ formatDateTime(incident.endTime) }}</td>
							<td class="whitespace-nowrap px-4 py-4 tabular-nums">{{ incident.duration }} {{ t('incidents.minuteShort') }}</td>
							<td class="max-w-xs px-4 py-4">{{ getSampleDataLabel(incident.reason || '—', t) }}</td>
							<td class="whitespace-nowrap px-4 py-4">
								<div class="flex gap-3">
									<button type="button" class="font-medium text-sky-700 hover:underline dark:text-sky-400" @click="openEditForm(incident)">{{ t('incidents.edit') }}</button>
									<button type="button" class="font-medium text-rose-700 hover:underline dark:text-rose-300" @click="confirmDelete(incident)">{{ t('incidents.delete') }}</button>
								</div>
							</td>
						</tr>
					</tbody>
				</table>
			</div>

			<div class="grid gap-3 md:hidden">
				<article v-for="incident in filteredIncidents" :key="incident.id" class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							<h2 class="break-words font-semibold text-slate-950 dark:text-white">{{ serviceName(incident.serviceId) }}</h2>
							<p class="mt-1 text-sm font-medium tabular-nums text-sky-700 dark:text-sky-400">{{ incident.duration }} {{ t('incidents.downtimeDuration') }}</p>
						</div>
						<div class="flex shrink-0 gap-3 text-sm">
							<button type="button" class="font-medium text-sky-700 hover:underline dark:text-sky-400" @click="openEditForm(incident)">{{ t('incidents.edit') }}</button>
							<button type="button" class="font-medium text-rose-700 hover:underline dark:text-rose-300" @click="confirmDelete(incident)">{{ t('incidents.delete') }}</button>
						</div>
					</div>
					<dl class="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
						<div>
							<dt class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ t('incidents.start') }}</dt>
							<dd class="mt-1 text-slate-800 dark:text-slate-200">{{ formatDateTime(incident.startTime) }}</dd>
						</div>
						<div>
							<dt class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ t('incidents.end') }}</dt>
							<dd class="mt-1 text-slate-800 dark:text-slate-200">{{ formatDateTime(incident.endTime) }}</dd>
						</div>
						<div class="col-span-2">
							<dt class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ t('incidents.reason') }}</dt>
							<dd class="mt-1 whitespace-pre-wrap text-slate-800 dark:text-slate-200">{{ getSampleDataLabel(incident.reason || '—', t) }}</dd>
						</div>
					</dl>
				</article>
			</div>
		</div>

		<div v-else class="mt-8 rounded-md border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
			<h2 class="text-lg font-semibold text-slate-900 dark:text-white">
				{{ incidentsStore.incidents.length ? t('incidents.noMatches') : t('incidents.emptyState') }}
			</h2>
			<p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">
				{{ incidentsStore.incidents.length ? t('incidents.matchText') : t('incidents.emptyText') }}
			</p>
			<button
				v-if="!incidentsStore.incidents.length"
				type="button"
				class="mt-5 min-h-10 rounded border border-sky-700 px-4 text-sm font-semibold text-sky-800 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-sky-500 dark:text-sky-300 dark:hover:bg-sky-950/40"
				@click="openAddForm"
			>
				{{ t('incidents.addFirst') }}
			</button>
		</div>

		<ToastNotification :message="toastMessage" :type="toastType" :visible="toastVisible" @close="toastVisible = false" />
		<ConfirmActionModal
			dialog-id="incident-delete-confirm"
			:visible="Boolean(incidentPendingDelete)"
			:title="t('incidents.deleteConfirmTitle')"
			:description="t('incidents.confirmDelete')"
			:cancel-label="t('incidents.deleteCancel')"
			:confirm-label="t('incidents.deleteConfirmAction')"
			variant="danger"
			@confirm="deletePendingIncident"
			@cancel="incidentPendingDelete = null"
		/>
		<IncidentForm
			v-if="isFormOpen"
			:incident="editingIncident"
			@save="saveIncident"
			@close="closeForm"
		/>
	</section>
</template>