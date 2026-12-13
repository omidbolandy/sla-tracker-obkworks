<script setup>
import { useLocale } from '../composables/useLocale'

const { t } = useLocale()
</script>

<template>
	<section class="mx-auto flex min-h-[40vh] max-w-4xl items-center py-8 text-center sm:py-12" aria-labelledby="not-found-title">
		<div class="mx-auto w-full max-w-2xl text-center">
			<div class="flex items-center justify-center gap-3 font-mono text-sm font-semibold text-rose-600 dark:text-rose-400">
				<span class="size-2 rounded-full bg-rose-500" aria-hidden="true"></span>
				<span>{{ t('notFound.eyebrow') }}</span>
			</div>

			<div class="mt-6 border-y border-slate-200 py-1 dark:border-slate-800">
				<p class="text-7xl font-semibold leading-none text-slate-200 dark:text-slate-800 sm:text-8xl" aria-hidden="true">404</p>
				<h1 id="not-found-title" class="mt-4 text-3xl font-semibold text-slate-950 dark:text-white">
					{{ t('notFound.title') }}
				</h1>
				<p class="mx-auto mt-3 max-w-xl leading-7 text-slate-600 dark:text-slate-300">
					{{ t('notFound.description') }}
				</p>

				<div class="mt-6 flex flex-wrap justify-center gap-3">
					<RouterLink to="/" class="inline-flex min-h-11 items-center justify-center rounded-md bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 dark:focus-visible:outline-sky-400">
						{{ t('notFound.homeButton') }}
					</RouterLink>
					<RouterLink to="/workspace" class="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:outline-sky-400">
						{{ t('notFound.workspaceButton') }}
					</RouterLink>
				</div>
			</div>
		</div>
	</section>
</template>