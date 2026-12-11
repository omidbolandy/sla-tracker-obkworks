<script setup>
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { addMonths, format, startOfMonth } from 'date-fns'
import PdfExport from '../components/PdfExport.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'
import SelectControl from '../components/SelectControl.vue'
import ToastNotification from '../components/ToastNotification.vue'
import IncidentsView from './IncidentsView.vue'
import ServicesView from './ServicesView.vue'
import { useIncidentsStore } from '../stores/incidents'
import { useServicesStore } from '../stores/services'
import { useLocale } from '../composables/useLocale'
import { calculateSLA, getLastSixMonthsRange } from '../utils/slaCalculator'
import { createSampleData, persistSampleData } from '../utils/sampleData'
import { getSampleDataLabel } from '../utils/sampleDataLabels'

const SlaChart = defineAsyncComponent(() => import('../components/SlaChart.vue'))
const servicesStore = useServicesStore()
const { lang, t } = useLocale()
const incidentsStore = useIncidentsStore()
const servicesViewRef = ref(null)
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('success')
const isSampleDataConfirmOpen = ref(false)
const today = new Date()
const currentYear = today.getFullYear()
const currentMonthStart = startOfMonth(today)
const nextMonthStart = startOfMonth(addMonths(currentMonthStart, 1))
const selectedServiceId = ref(servicesStore.services[0]?.id ?? '')
const selectedReportMonth = ref(format(today, 'yyyy-MM'))
const selectedReportMonthNumber = computed(() => Number(selectedReportMonth.value.slice(-2)))
const isPreviousReportMonthDisabled = computed(() => selectedReportMonthNumber.value <= 1)
const isNextReportMonthDisabled = computed(() => selectedReportMonthNumber.value >= 12)
const reportRequest = ref(null)
const pdfExportRef = ref(null)

const serviceMetrics = computed(() => servicesStore.services.map((service) => ({
	service,
	...calculateSLA(service.id, today.getFullYear(), today.getMonth() + 1, servicesStore.services, incidentsStore.incidents),
})))

const totalIncidentsThisMonth = computed(() => incidentsStore.incidents.filter((incident) => {
	const start = new Date(incident.startTime)
	const end = new Date(incident.endTime)
	return Number.isFinite(start.getTime())
		&& Number.isFinite(end.getTime())
		&& start < nextMonthStart
		&& end > currentMonthStart
}).length)

const bestService = computed(() => [...serviceMetrics.value].sort((first, second) =>
	second.uptimePercent - first.uptimePercent
	|| first.incidentCount - second.incidentCount
	|| second.slaTarget - first.slaTarget,
)[0] ?? null)

const worstService = computed(() => [...serviceMetrics.value].sort((first, second) =>
	first.uptimePercent - second.uptimePercent
	|| second.incidentCount - first.incidentCount
	|| (first.uptimePercent - first.slaTarget) - (second.uptimePercent - second.slaTarget),
)[0] ?? null)

const reportService = computed(() => servicesStore.services.find((service) => service.id === reportRequest.value?.serviceId) ?? null)
const reportMetrics = computed(() => {
	if (!reportRequest.value) return null
	return calculateSLA(
		reportRequest.value.serviceId,
		reportRequest.value.year,
		reportRequest.value.month,
		servicesStore.services,
		incidentsStore.incidents,
	)
})

const reportChartData = computed(() => {
	if (!reportRequest.value) return []

	return getLastSixMonthsRange(reportRequest.value.year, reportRequest.value.month).map((range) => {
		const metrics = calculateSLA(
			reportRequest.value.serviceId,
			range.year,
			range.month,
			servicesStore.services,
			incidentsStore.incidents,
		)
		return {
			label: formatMonth(new Date(range.year, range.month - 1, 1)),
			uptime: metrics.uptimePercent,
			slaTarget: metrics.slaTarget,
		}
	})
})

const reportIncidents = computed(() => {
	if (!reportRequest.value) return []

	const monthStart = startOfMonth(new Date(reportRequest.value.year, reportRequest.value.month - 1, 1))
	const monthEnd = startOfMonth(addMonths(monthStart, 1))
	return incidentsStore.incidents
		.filter((incident) => incident.serviceId === reportRequest.value.serviceId)
		.filter((incident) => {
			const start = new Date(incident.startTime)
			const end = new Date(incident.endTime)
			return Number.isFinite(start.getTime())
				&& Number.isFinite(end.getTime())
				&& start < monthEnd
				&& end > monthStart
		})
		.sort((first, second) => new Date(first.startTime) - new Date(second.startTime))
})

const reportPdfIncidents = computed(() => reportIncidents.value.map((incident) => ({
	...incident,
	reason: getSampleDataLabel(incident.reason, t),
})))

watch(
	() => servicesStore.services.map((service) => service.id),
	(serviceIds) => {
		if (!serviceIds.includes(selectedServiceId.value)) selectedServiceId.value = serviceIds[0] ?? ''
		if (reportRequest.value && !serviceIds.includes(reportRequest.value.serviceId)) reportRequest.value = null
	},
	{ immediate: true },
)

function formatPercent(value) {
	return `${Number(Number(value).toFixed(3))}%`
}

function formatDuration(minutes) {
	const hours = Math.floor(minutes / 60)
	const remainingMinutes = minutes % 60
	if (lang.value === 'fa') {
		return hours
			? `${hours} ${t('common.hours')} و ${remainingMinutes} ${t('common.minutes')}`
			: `${remainingMinutes} ${t('common.minutes')}`
	}
	return hours ? `${hours}h ${remainingMinutes}m` : `${remainingMinutes} min`
}

function formatDateTime(value) {
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return t('reports.invalidDate')

	return new Intl.DateTimeFormat(lang.value === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US', {
		dateStyle: 'medium',
		timeStyle: 'short',
	}).format(date)
}

function formatMonth(value) {
	return new Intl.DateTimeFormat(lang.value === 'fa' ? 'fa-IR-u-ca-gregory' : 'en-US', {
		month: 'long',
		year: 'numeric',
	}).format(value)
}

function formatSelectedReportMonth(value) {
	const [year, month] = value.split('-').map(Number)
	if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return ''

	return formatMonth(new Date(year, month - 1, 1))
}

function stepReportMonth(offset) {
	const month = selectedReportMonthNumber.value + offset
	if (!Number.isInteger(month) || month < 1 || month > 12) return

	selectedReportMonth.value = `${currentYear}-${String(month).padStart(2, '0')}`
}

function generateReport() {
	const [year, month] = selectedReportMonth.value.split('-').map(Number)
	if (!selectedServiceId.value || year !== currentYear || !Number.isInteger(month) || month < 1 || month > 12) return

	reportRequest.value = {
		serviceId: selectedServiceId.value,
		year,
		month,
	}
}

function statusLabel(status) {
	return status === 'ok'
		? t('workspace.overview.statusOk')
		: status === 'warning'
			? t('workspace.overview.statusWarning')
			: t('workspace.overview.statusCritical')
}

function serviceTypeLabel(type) {
	const key = `services.types.${type}`
	const label = t(key)
	return label === key ? type : label
}

function exportReport() {
	if (!reportRequest.value || !reportMetrics.value) return

	pdfExportRef.value?.exportPDF?.()
}

function openFirstServiceForm() {
	servicesViewRef.value?.openAddForm()
}

function showToast(message, type = 'success') {
	toastMessage.value = message
	toastType.value = type
	toastVisible.value = true
}

function loadSampleData() {
	if (servicesStore.services.length || incidentsStore.incidents.length) {
		isSampleDataConfirmOpen.value = true
		return
	}

	replaceWithSampleData()
}

function replaceWithSampleData() {
	isSampleDataConfirmOpen.value = false
	const sampleData = createSampleData()
	try {
		persistSampleData(sampleData)
		servicesStore.services = sampleData.services
		incidentsStore.incidents = sampleData.incidents
		showToast(t('workspace.sampleDataLoaded'))
	} catch {
		showToast(t('workspace.sampleDataError'), 'error')
	}
}
</script>

<template>
	<div class="space-y-12 pb-8">
		<header class="space-y-5">
			<div>
				<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('workspace.eyebrow') }}</p>
				<h1 class="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{{ t('workspace.title') }}</h1>
				<p class="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('workspace.intro') }}</p>
				<p class="mt-2 max-w-2xl text-xs leading-5 text-slate-500 dark:text-slate-400">{{ t('calendar.workspaceHint') }}</p>
			</div>
			<nav class="flex flex-wrap gap-2" :aria-label="t('workspace.quickLinks')">
				<a href="#services" class="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300">{{ t('workspace.servicesLink') }}</a>
				<a href="#incidents" class="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300">{{ t('workspace.incidentsLink') }}</a>
				<a href="#reports" class="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-sky-500 hover:text-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-sky-300">{{ t('workspace.reportsLink') }}</a>
				<button type="button" class="rounded-full border border-sky-300 px-3 py-1.5 text-sm font-medium text-sky-800 hover:bg-sky-50 dark:border-sky-800 dark:text-sky-300 dark:hover:bg-sky-950/40" @click="loadSampleData">{{ t('workspace.loadSampleData') }}</button>
			</nav>
		</header>

		<section v-if="servicesStore.services.length === 0" class="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 dark:border-sky-900 dark:from-sky-950/50 dark:to-slate-900 sm:p-7" aria-labelledby="getting-started-heading">
			<div class="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
				<div>
					<h2 id="getting-started-heading" class="text-xl font-semibold text-slate-950 dark:text-white">{{ t('workspace.gettingStarted') }}</h2>
					<p class="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">{{ t('workspace.startDescription') }}</p>
				</div>
				<button type="button" class="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400" @click="openFirstServiceForm">
					{{ t('workspace.addServiceCta') }}
				</button>
			</div>
			<ol class="mt-6 grid gap-3 text-sm text-slate-700 dark:text-slate-200 sm:grid-cols-3">
				<li v-for="(step, index) in t('workspace.steps')" :key="step" class="flex items-start gap-3 rounded-lg border border-sky-100 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900/70">
					<span class="grid size-7 shrink-0 place-items-center rounded-full bg-sky-100 text-xs font-bold text-sky-800 dark:bg-sky-900 dark:text-sky-200">{{ index + 1 }}</span>
					<span class="pt-1">{{ step }}</span>
				</li>
			</ol>
		</section>
		<ToastNotification :message="toastMessage" :type="toastType" :visible="toastVisible" @close="toastVisible = false" />
		<ConfirmActionModal
			dialog-id="sample-data-confirm"
			:visible="isSampleDataConfirmOpen"
			:title="t('workspace.sampleDataConfirmTitle')"
			:description="t('workspace.confirmReplaceSampleData')"
			:cancel-label="t('workspace.sampleDataCancel')"
			:confirm-label="t('workspace.sampleDataReplace')"
			@confirm="replaceWithSampleData"
			@cancel="isSampleDataConfirmOpen = false"
		/>

		<ServicesView ref="servicesViewRef" embedded />

		<hr class="border-slate-200 dark:border-slate-800" />

		<IncidentsView embedded />

		<hr class="border-slate-200 dark:border-slate-800" />

		<section aria-labelledby="overview-heading">
			<header class="mb-6">
				<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ formatMonth(today) }}</p>
				<h2 id="overview-heading" class="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{{ t('workspace.overview.title') }}</h2>
			</header>

			<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
					<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('workspace.overview.totalServices') }}</p>
					<p class="mt-3 text-3xl font-semibold tabular-nums text-slate-950 dark:text-white">{{ servicesStore.services.length }}</p>
				</article>
				<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
					<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('workspace.overview.totalIncidents') }}</p>
					<p class="mt-3 text-3xl font-semibold tabular-nums text-slate-950 dark:text-white">{{ totalIncidentsThisMonth }}</p>
				</article>
				<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
					<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('workspace.overview.bestService') }}</p>
					<p class="mt-3 truncate text-lg font-semibold text-slate-950 dark:text-white" :title="bestService ? getSampleDataLabel(bestService.service.name, t) : ''">{{ bestService ? getSampleDataLabel(bestService.service.name, t) : '—' }}</p>
					<p class="mt-1 text-sm tabular-nums text-sky-700 dark:text-sky-400">{{ bestService ? formatPercent(bestService.uptimePercent) : '—' }}</p>
				</article>
				<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
					<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('workspace.overview.worstService') }}</p>
					<p class="mt-3 truncate text-lg font-semibold text-slate-950 dark:text-white" :title="worstService ? getSampleDataLabel(worstService.service.name, t) : ''">{{ worstService ? getSampleDataLabel(worstService.service.name, t) : '—' }}</p>
					<p class="mt-1 text-sm tabular-nums text-slate-600 dark:text-slate-300">{{ worstService ? formatPercent(worstService.uptimePercent) : '—' }}</p>
				</article>
			</div>

			<div class="mt-6 overflow-x-auto rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
				<table class="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
					<thead class="bg-slate-50 dark:bg-slate-950/60">
						<tr class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400" :class="lang === 'fa' ? 'text-right' : 'text-left'">
							<th scope="col" class="px-4 py-3">{{ t('workspace.overview.name') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('workspace.overview.type') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('workspace.overview.uptime') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('workspace.overview.status') }}</th>
							<th scope="col" class="px-4 py-3">{{ t('workspace.overview.incidentsMonth') }}</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
						<tr v-for="metric in serviceMetrics" :key="metric.service.id" class="text-sm text-slate-700 dark:text-slate-300">
							<td class="whitespace-nowrap px-4 py-3 font-medium text-slate-900 dark:text-white">{{ getSampleDataLabel(metric.service.name, t) }}</td>
							<td class="whitespace-nowrap px-4 py-3">{{ serviceTypeLabel(metric.service.type) }}</td>
							<td class="whitespace-nowrap px-4 py-3 tabular-nums">{{ formatPercent(metric.uptimePercent) }}</td>
							<td class="whitespace-nowrap px-4 py-3">
								<span
									class="inline-flex rounded px-2 py-1 text-xs font-semibold"
									:class="metric.status === 'ok'
										? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
										: metric.status === 'warning'
											? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300'
											: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'"
								>
									{{ statusLabel(metric.status) }}
								</span>
							</td>
							<td class="whitespace-nowrap px-4 py-3 tabular-nums">{{ metric.incidentCount }}</td>
						</tr>
						<tr v-if="!serviceMetrics.length">
							<td colspan="5" class="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">{{ t('workspace.overview.noServices') }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</section>

		<hr class="border-slate-200 dark:border-slate-800" />

		<section id="reports" aria-labelledby="reports-heading">
			<header class="mb-5">
				<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('reports.title') }}</p>
				<h2 id="reports-heading" class="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{{ t('workspace.overview.titleReports') }}</h2>
			</header>

			<div class="flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-end">
				<div class="w-full sm:max-w-sm">
					<label for="report-service" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('workspace.overview.selectService') }}</label>
					<SelectControl>
						<select
							id="report-service"
							v-model="selectedServiceId"
							:disabled="!servicesStore.services.length"
							class="min-h-10 w-full appearance-none rounded-md border border-slate-300 bg-white py-2 ps-3 pe-10 text-sm text-slate-900 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-400/20 dark:disabled:bg-slate-800"
						>
							<option v-if="!servicesStore.services.length" value="">{{ t('workspace.overview.noServicesAvailable') }}</option>
							<option v-for="service in servicesStore.services" :key="service.id" :value="service.id">{{ getSampleDataLabel(service.name, t) }}</option>
						</select>
					</SelectControl>
					<p aria-hidden="true" class="mt-1 h-4"></p>
				</div>
				<div class="w-full sm:max-w-xs">
					<label id="report-month-label" class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('workspace.overview.selectMonth') }}</label>
					<div
						id="report-month"
						role="group"
						aria-labelledby="report-month-label"
						aria-describedby="report-month-hint"
						class="flex min-h-10 items-stretch overflow-hidden rounded-md border border-slate-300 bg-white text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
					>
						<div class="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3 py-1" aria-live="polite">
							<span class="truncate font-medium">{{ formatSelectedReportMonth(selectedReportMonth) }}</span>
							<span dir="ltr" class="text-xs tabular-nums text-slate-500 dark:text-slate-400">
								{{ selectedReportMonth }} · {{ t('calendar.gregorian') }}
							</span>
						</div>
						<div class="flex shrink-0 border-s border-slate-200 dark:border-slate-700">
							<button
								type="button"
								:aria-label="t('workspace.nextReportMonth')"
								:title="t('workspace.nextReportMonth')"
								:disabled="isNextReportMonthDisabled"
								class="grid w-9 place-items-center text-slate-600 transition-colors hover:bg-slate-100 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
								@click="stepReportMonth(1)"
							>
								<svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
									<path fill-rule="evenodd" d="M5.22 12.53a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 1 1-1.06 1.06L10 8.28l-3.72 3.72a.75.75 0 0 1-1.06 0Z" clip-rule="evenodd" />
								</svg>
							</button>
							<button
								type="button"
								:aria-label="t('workspace.previousReportMonth')"
								:title="t('workspace.previousReportMonth')"
								:disabled="isPreviousReportMonthDisabled"
								class="grid w-9 place-items-center border-s border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
								@click="stepReportMonth(-1)"
							>
								<svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
									<path fill-rule="evenodd" d="M14.78 7.47a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 8.53a.75.75 0 1 1 1.06-1.06L10 11.19l3.72-3.72a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd" />
								</svg>
							</button>
						</div>
					</div>
					<p id="report-month-hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ t('calendar.monthHint') }}</p>
				</div>
				<div class="flex flex-col">
					<span aria-hidden="true" class="hidden h-10 sm:block"></span>
					<button
						type="button"
						:disabled="!selectedServiceId || !selectedReportMonth"
						class="min-h-10 self-start rounded-md bg-sky-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 sm:-translate-y-5 sm:self-end"
						@click="generateReport"
					>
						{{ t('workspace.overview.generateReport') }}
					</button>
				</div>
				<p v-if="!servicesStore.services.length" class="text-sm text-slate-500 dark:text-slate-400 sm:ml-auto">
					<RouterLink to="/workspace#services" class="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400">{{ t('workspace.overview.addServicePrompt') }}</RouterLink>
					{{ t('workspace.overview.addServiceText') }}
				</p>
			</div>

			<div v-if="reportRequest && reportMetrics" class="mt-6 space-y-6">
				<div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<h3 class="text-lg font-semibold text-slate-950 dark:text-white">{{ reportService?.name ?? t('reports.unnamedService') }}</h3>
						<p class="text-sm text-slate-500 dark:text-slate-400">{{ formatMonth(new Date(reportRequest.year, reportRequest.month - 1, 1)) }}</p>
					</div>
					<button
						type="button"
						class="min-h-9 self-start rounded border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:self-auto"
						@click="exportReport"
					>
						{{ t('reports.exportPdf') }}
					</button>
				</div>

				<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
						<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('reports.uptime') }}</p>
						<p class="mt-3 text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">{{ formatPercent(reportMetrics.uptimePercent) }}</p>
					</article>
					<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
						<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('reports.downtime') }}</p>
						<p class="mt-3 text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">{{ formatDuration(reportMetrics.downtimeMinutes) }}</p>
					</article>
					<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
						<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('reports.incidentCount') }}</p>
						<p class="mt-3 text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">{{ reportMetrics.incidentCount }}</p>
					</article>
					<article class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
						<p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ t('reports.slaTarget') }}</p>
						<p class="mt-3 text-2xl font-semibold tabular-nums text-slate-950 dark:text-white">{{ formatPercent(reportMetrics.slaTarget) }}</p>
					</article>
				</div>

				<section class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5" :aria-label="t('reports.chartAria')">
					<SlaChart :chart-data="reportChartData" />
				</section>

				<section aria-labelledby="report-incidents-heading">
					<h3 id="report-incidents-heading" class="mb-3 text-lg font-semibold text-slate-950 dark:text-white">{{ t('reports.incidentsTable') }}</h3>
					<div class="overflow-x-auto rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
						<table class="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
							<thead class="bg-slate-50 dark:bg-slate-950/60">
								<tr class="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400" :class="lang === 'fa' ? 'text-right' : 'text-left'">
									<th scope="col" class="px-4 py-3">{{ t('reports.start') }}</th>
									<th scope="col" class="px-4 py-3">{{ t('reports.end') }}</th>
									<th scope="col" class="px-4 py-3">{{ t('reports.duration') }}</th>
									<th scope="col" class="px-4 py-3">{{ t('reports.reason') }}</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-slate-100 dark:divide-slate-800">
								<tr v-for="incident in reportIncidents" :key="incident.id" class="text-sm text-slate-700 dark:text-slate-300">
									<td class="whitespace-nowrap px-4 py-3">{{ formatDateTime(incident.startTime) }}</td>
									<td class="whitespace-nowrap px-4 py-3">{{ formatDateTime(incident.endTime) }}</td>
									<td class="whitespace-nowrap px-4 py-3 tabular-nums">{{ incident.duration }} {{ t('reports.minuteShort') }}</td>
									<td class="px-4 py-3">{{ getSampleDataLabel(incident.reason || '—', t) }}</td>
								</tr>
								<tr v-if="!reportIncidents.length">
									<td colspan="4" class="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">{{ t('reports.noIncidents') }}</td>
								</tr>
							</tbody>
						</table>
					</div>
				</section>
			</div>

			<p v-else class="mt-6 text-sm text-slate-500 dark:text-slate-400">{{ t('workspace.overview.chooseReport') }}</p>
			<PdfExport
				v-if="reportRequest && reportMetrics"
				ref="pdfExportRef"
				:service-name="reportService ? getSampleDataLabel(reportService.name, t) : 'Unnamed service'"
				:filename-service-name="reportService?.name ?? 'Unnamed service'"
				:period="format(new Date(reportRequest.year, reportRequest.month - 1, 1), 'MMMM yyyy')"
				:uptime-percent="reportMetrics.uptimePercent"
				:downtime-minutes="reportMetrics.downtimeMinutes"
				:incident-count="reportMetrics.incidentCount"
				:sla-target="reportMetrics.slaTarget"
				:incidents="reportPdfIncidents"
			/>
		</section>
	</div>
</template>