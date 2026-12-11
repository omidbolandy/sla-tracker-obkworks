<script setup>
import { useLocale } from '../composables/useLocale'
const { t } = useLocale()
</script>

<template>
	<article class="mx-auto max-w-3xl pb-12">
		<header class="border-b border-slate-200 pb-8 dark:border-slate-800">
			<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('privacy.eyebrow') }}</p>
			<h1 class="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{{ t('privacy.title') }}</h1>
		</header>

		<div class="divide-y divide-slate-200 dark:divide-slate-800">
			<section class="py-8">
				<h2 class="text-xl font-semibold text-slate-900 dark:text-white">{{ t('privacy.dataTitle') }}</h2>
				<p class="mt-3 leading-7 text-slate-600 dark:text-slate-300">
					{{ t('privacy.dataText') }}
				</p>
			</section>

			<section class="py-8">
				<h2 class="text-xl font-semibold text-slate-900 dark:text-white">{{ t('privacy.noTrackingTitle') }}</h2>
				<p class="mt-3 leading-7 text-slate-600 dark:text-slate-300">
					{{ t('privacy.noTrackingText') }}
				</p>
			</section>
		</div>

	</article>
</template>