<script setup>
import { useLocale } from '../composables/useLocale'
const { t, lang } = useLocale()
</script>

<template>
	<div class="space-y-20 pb-8 sm:space-y-24">
		<section class="relative overflow-hidden border-b border-slate-200 py-12 dark:border-slate-800 sm:py-16">
			<div class="absolute inset-y-0 right-0 -z-10 w-1/3 border-l border-slate-200/70 bg-sky-50/70 dark:border-slate-800 dark:bg-sky-950/20" aria-hidden="true"></div>
			<div class="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
				<div class="min-w-0">
					<p class="mb-5 text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('home.eyebrow') }}</p>
					<h1 class="text-4xl font-semibold leading-tight text-slate-950 dark:text-white sm:text-6xl">{{ t('home.title') }}</h1>
					<p class="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
						{{ t('home.subtitle') }}
					</p>
					<RouterLink
						to="/workspace"
						class="mt-8 inline-flex min-h-11 items-center justify-center rounded-md bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
					>
						{{ t('home.cta') }}
						<span class="ms-3 text-lg leading-none" aria-hidden="true">{{ lang === 'fa' ? '←' : '→' }}</span>
					</RouterLink>
				</div>

				<aside
					:aria-label="t('home.snapshotAria')"
					class="min-w-0 rounded-2xl bg-gradient-to-br from-white via-sky-50 to-violet-50 p-5 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 dark:ring-slate-700/70 sm:p-7"
				>
					<div class="flex items-center justify-between gap-3">
						<p class="text-sm font-semibold text-slate-700 dark:text-slate-200">{{ t('home.snapshotLabel') }}</p>
						<span class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
							<span class="size-1.5 rounded-full bg-emerald-500" aria-hidden="true"></span>
							{{ t('home.snapshotHealthy') }}
						</span>
					</div>

					<div class="mt-7 flex items-end justify-between gap-4">
						<div class="min-w-0">
							<p class="truncate text-base font-semibold text-slate-950 dark:text-white">{{ t('home.snapshotService') }}</p>
							<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ t('home.snapshotTarget') }} <span dir="ltr" class="tabular-nums">99.9%</span></p>
						</div>
						<p dir="ltr" class="shrink-0 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">99.95%</p>
					</div>

					<div class="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
						<div class="h-full w-[99.95%] rounded-full bg-gradient-to-r from-sky-500 to-violet-500" role="progressbar" :aria-label="t('home.snapshotUptime')" aria-valuemin="0" aria-valuemax="100" aria-valuenow="99.95"></div>
					</div>

					<div class="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-4 dark:border-slate-700/80">
						<div class="min-w-0">
							<p class="text-xs text-slate-500 dark:text-slate-400">{{ t('home.snapshotDowntime') }}</p>
							<p :dir="lang === 'fa' ? 'rtl' : 'ltr'" class="mt-1 text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">{{ t('home.snapshotDowntimeValue') }}</p>
						</div>
						<div class="min-w-0">
							<p class="text-xs text-slate-500 dark:text-slate-400">{{ t('home.snapshotTrend') }}</p>
							<p class="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">{{ t('home.snapshotSixMonths') }}</p>
						</div>
					</div>
					<p class="mt-5 text-xs text-slate-500 dark:text-slate-400">{{ t('home.snapshotNote') }}</p>
				</aside>
			</div>
		</section>

		<section aria-labelledby="features-heading">
			<div class="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('home.eyebrow') }}</p>
					<h2 id="features-heading" class="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{{ t('home.featuresTitle') }}</h2>
				</div>
				<p class="max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featuresIntro') }}</p>
			</div>

			<div class="grid gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-800">
				<article class="min-h-40 bg-white p-5 dark:bg-slate-900">
					<span class="text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">01</span>
					<h3 class="mt-5 font-semibold text-slate-900 dark:text-white">{{ t('home.features[0]') }}</h3>
					<p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featureDescriptions[0]') }}</p>
				</article>
				<article class="min-h-40 bg-white p-5 dark:bg-slate-900">
					<span class="text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">02</span>
					<h3 class="mt-5 font-semibold text-slate-900 dark:text-white">{{ t('home.features[1]') }}</h3>
					<p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featureDescriptions[1]') }}</p>
				</article>
				<article class="min-h-40 bg-white p-5 dark:bg-slate-900">
					<span class="text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">03</span>
					<h3 class="mt-5 font-semibold text-slate-900 dark:text-white">{{ t('home.features[2]') }}</h3>
					<p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featureDescriptions[2]') }}</p>
				</article>
				<article class="min-h-40 bg-white p-5 dark:bg-slate-900">
					<span class="text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">04</span>
					<h3 class="mt-5 font-semibold text-slate-900 dark:text-white">{{ t('home.features[3]') }}</h3>
					<p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featureDescriptions[3]') }}</p>
				</article>
				<article class="min-h-40 bg-white p-5 dark:bg-slate-900">
					<span class="text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">05</span>
					<h3 class="mt-5 font-semibold text-slate-900 dark:text-white">{{ t('home.features[4]') }}</h3>
					<p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featureDescriptions[4]') }}</p>
				</article>
				<article class="min-h-40 bg-white p-5 dark:bg-slate-900">
					<span class="text-xs font-semibold tabular-nums text-sky-700 dark:text-sky-400">06</span>
					<h3 class="mt-5 font-semibold text-slate-900 dark:text-white">{{ t('home.features[5]') }}</h3>
					<p class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{{ t('home.featureDescriptions[5]') }}</p>
				</article>
			</div>
		</section>

		<section aria-labelledby="steps-heading" class="border-t border-slate-200 pt-12 dark:border-slate-800 sm:pt-14">
			<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('home.workflowEyebrow') }}</p>
			<h2 id="steps-heading" class="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{{ t('home.howTitle') }}</h2>
			<ol class="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
				<li class="border-s-2 border-sky-600 ps-4 dark:border-sky-400">
					<span class="text-xs font-semibold text-slate-500 dark:text-slate-400">{{ t('home.stepLabels[0]') }}</span>
					<h3 class="mt-2 font-semibold text-slate-900 dark:text-white">{{ t('home.steps[0]') }}</h3>
				</li>
				<li class="border-s-2 border-sky-600 ps-4 dark:border-sky-400">
					<span class="text-xs font-semibold text-slate-500 dark:text-slate-400">{{ t('home.stepLabels[1]') }}</span>
					<h3 class="mt-2 font-semibold text-slate-900 dark:text-white">{{ t('home.steps[1]') }}</h3>
				</li>
				<li class="border-s-2 border-sky-600 ps-4 dark:border-sky-400">
					<span class="text-xs font-semibold text-slate-500 dark:text-slate-400">{{ t('home.stepLabels[2]') }}</span>
					<h3 class="mt-2 font-semibold text-slate-900 dark:text-white">{{ t('home.steps[2]') }}</h3>
				</li>
			</ol>
		</section>
	</div>
</template>