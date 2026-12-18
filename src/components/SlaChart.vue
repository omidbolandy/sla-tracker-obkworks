<script setup>
import { computed } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
import { useLocale } from '../composables/useLocale'

const props = defineProps({
	chartData: {
		type: Array,
		default: () => [],
	},
})

const { lang, t } = useLocale()

const series = computed(() => [{
	name: t('reports.uptime'),
	data: props.chartData.map((item) => Number(item.uptime)),
}])

const chartOptions = computed(() => ({
	chart: {
		type: 'bar',
		toolbar: { show: false },
		zoom: { enabled: false },
		foreColor: '#94a3b8',
		fontFamily: 'ui-sans-serif, system-ui, sans-serif',
	},
	colors: props.chartData.map((item) => item.uptime >= item.slaTarget ? '#16a34a' : '#dc2626'),
	plotOptions: {
		bar: {
			horizontal: false,
			distributed: true,
			columnWidth: '48%',
			borderRadius: 3,
		},
	},
	dataLabels: { enabled: false },
	legend: { show: false },
	grid: { borderColor: '#334155', strokeDashArray: 4 },
	xaxis: {
		categories: props.chartData.map((item) => item.label),
		axisBorder: { color: '#475569' },
		axisTicks: { color: '#475569' },
		labels: { rotate: -25, trim: true },
	},
	yaxis: {
		min: 0,
		max: 100,
		tickAmount: 5,
		labels: { formatter: (value) => `${Number(value).toFixed(0)}%` },
	},
	tooltip: {
		custom: ({ dataPointIndex }) => {
			const item = props.chartData[dataPointIndex]
			if (!item) return ''

			const locale = lang.value === 'fa' ? 'fa-IR' : 'en-US'
			const uptime = Number(item.uptime).toLocaleString(locale, { maximumFractionDigits: 3 })
			const target = Number(item.slaTarget).toLocaleString(locale, { maximumFractionDigits: 3 })
			if (lang.value === 'fa') {
				return `<div dir="rtl" lang="fa" style="direction:rtl;text-align:right" class="min-w-44 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-lg"><p class="text-right font-semibold" style="direction:rtl;text-align:right">${item.label}</p><p class="flex w-full flex-row-reverse items-center justify-end gap-1 text-right"><strong style="direction:ltr;unicode-bidi:isolate">${uptime}%</strong><span>${t('reports.uptime')}</span></p><p class="flex w-full flex-row-reverse items-center justify-end gap-1 text-right"><strong style="direction:ltr;unicode-bidi:isolate">${target}%</strong><span>${t('reports.slaTarget')}</span></p></div>`
			}
			return `<div dir="ltr" lang="en" class="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-lg"><p class="font-semibold">${item.label}</p><p>${t('reports.uptime')}: <strong>${uptime}%</strong></p><p>${t('reports.slaTarget')}: <strong>${target}%</strong></p></div>`
		},
	},
	responsive: [{
		breakpoint: 640,
		options: {
			plotOptions: { bar: { columnWidth: '65%' } },
			xaxis: { labels: { rotate: -40 } },
		},
	}],
}))
</script>

<template>
	<div class="min-w-0">
		<VueApexCharts
			v-if="chartData.length"
			type="bar"
			height="320"
			:options="chartOptions"
			:series="series"
		/>
		<p v-else class="py-16 text-center text-sm text-slate-500 dark:text-slate-400">{{ t('reports.lastSixMonths') }}</p>
	</div>
</template>