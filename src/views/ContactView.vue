<script setup>
import { useLocale } from '../composables/useLocale'

const { t } = useLocale()
</script>

<template>
	<div class="mx-auto max-w-5xl pb-12">
		<header class="max-w-2xl">
			<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('contact.eyebrow') }}</p>
			<h1 class="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{{ t('contact.title') }}</h1>
			<p class="mt-4 leading-7 text-slate-600 dark:text-slate-300">
				{{ t('contact.intro') }}
			</p>
		</header>

		<div class="mt-10 border-t border-slate-200 pt-8 dark:border-slate-800">
			<section aria-labelledby="contact-links-heading">
				<h2 id="contact-links-heading" class="text-lg font-semibold text-slate-900 dark:text-white">{{ t('contact.details') }}</h2>
				<div class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<a href="https://www.obkworks.tr" target="_blank" rel="noopener noreferrer" class="group flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
						<span class="grid size-11 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
							<svg xmlns="http://www.w3.org/2000/svg" class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20"></path><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
						</span>
						<span class="min-w-0"><span class="block text-sm font-semibold text-slate-900 dark:text-white">{{ t('contact.channels.website') }}</span><span class="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">obkworks.tr</span></span>
					</a>
					<a href="https://github.com/omidbolandy" target="_blank" rel="noopener noreferrer" class="group flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
						<span class="grid size-11 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
							<svg xmlns="http://www.w3.org/2000/svg" class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.43 2.48 3.38 1.75.1-.73.39-1.23.7-1.52-2.47-.28-5.06-1.24-5.06-5.5 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.27-2.59 5.21-5.07 5.49.4.35.75 1.02.75 2.06v3.33c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
						</span>
						<span class="min-w-0"><span class="block text-sm font-semibold text-slate-900 dark:text-white">{{ t('contact.channels.github') }}</span><span class="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">omidbolandy</span></span>
					</a>
					<a href="https://www.linkedin.com/in/omid-bolandy" target="_blank" rel="noopener noreferrer" class="group flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
						<span class="grid size-11 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
							<svg xmlns="http://www.w3.org/2000/svg" class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.53v16.94c0 .85.69 1.53 1.55 1.53h16.9c.86 0 1.55-.68 1.55-1.53V3.53c0-.85-.69-1.53-1.55-1.53ZM7.93 18.5H4.97V9h2.96v9.5ZM6.45 7.7a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44ZM19 18.5h-2.96v-4.62c0-1.1-.02-2.51-1.53-2.51-1.54 0-1.78 1.2-1.78 2.43v4.7H9.77V9h2.84v1.3h.04c.4-.75 1.36-1.53 2.8-1.53 3 0 3.55 1.97 3.55 4.53v5.2Z"/></svg>
						</span>
						<span class="min-w-0"><span class="block text-sm font-semibold text-slate-900 dark:text-white">{{ t('contact.channels.linkedin') }}</span><span class="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">omid-bolandy</span></span>
					</a>
					<a href="https://t.me/obkWorksBot" target="_blank" rel="noopener noreferrer" class="group flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
						<span class="grid size-11 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
							<svg xmlns="http://www.w3.org/2000/svg" class="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m21.8 4.2-3.3 15.55c-.25 1.1-.9 1.37-1.82.85l-5.04-3.72-2.43 2.34c-.27.27-.5.5-1.02.5l.36-5.13 9.34-8.44c.4-.36-.09-.56-.61-.2L5.73 13.18.75 11.62c-1.08-.34-1.1-1.08.23-1.6L20.45 2.4c.9-.33 1.69.22 1.35 1.8Z"/></svg>
						</span>
						<span class="min-w-0"><span class="block text-sm font-semibold text-slate-900 dark:text-white">{{ t('contact.channels.telegram') }}</span><span class="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">@obkWorksBot</span></span>
					</a>
					<a href="mailto:omidbolandy@gmail.com" class="group flex min-w-0 items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
						<span class="grid size-11 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
							<svg xmlns="http://www.w3.org/2000/svg" class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path></svg>
						</span>
						<span class="min-w-0"><span class="block text-sm font-semibold text-slate-900 dark:text-white">{{ t('contact.channels.gmail') }}</span><span class="mt-1 block truncate text-sm text-slate-500 dark:text-slate-400">omidbolandy@gmail.com</span></span>
					</a>
				</div>
			</section>
		</div>
	</div>
</template>