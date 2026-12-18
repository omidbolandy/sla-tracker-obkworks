<script setup>
import { ref, watchEffect } from 'vue'
import { Analytics } from '@vercel/analytics/vue'
import BackToTopButton from './components/BackToTopButton.vue'
import { useRoute } from 'vue-router'
import { useLocale } from './composables/useLocale'

const { lang, t, toggleLang } = useLocale()
const route = useRoute()
const mobileMenuOpen = ref(false)
const isDark = ref(document.documentElement.classList.contains('dark'))

watchEffect(() => {
	const page = {
		'/': 'home',
		'/workspace': 'workspace',
		'/privacy': 'privacy',
		'/contact': 'contact',
  }[route.path] ?? 'notFound'
	document.title = t(`seo.${page}Title`)
	document.querySelector('meta[name="description"]')
		?.setAttribute('content', t(`seo.${page}Description`))
})

function toggleTheme() {
	isDark.value = document.documentElement.classList.toggle('dark')
	localStorage.setItem('sla_darkmode', String(isDark.value))
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-900/90">
      <nav class="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4" aria-label="Main navigation">
        <RouterLink to="/" dir="ltr" class="flex shrink-0 items-center gap-2 whitespace-nowrap text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
          <img src="/obk-logo.png" alt="SLA" class="size-12 shrink-0 object-contain">
          <span aria-hidden="true" class="text-slate-400 dark:text-slate-500">|</span>
          <span>SLA Tracker</span>
        </RouterLink>

        <div class="flex items-center gap-2 sm:gap-6">
          <div class="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-5 text-sm text-slate-600 dark:text-slate-300 md:flex">
            <RouterLink to="/workspace" class="hover:text-sky-600 dark:hover:text-sky-400">{{ t('nav.workspace') }}</RouterLink>
            <RouterLink to="/privacy" class="hover:text-sky-600 dark:hover:text-sky-400">{{ t('nav.privacy') }}</RouterLink>
            <RouterLink to="/contact" class="hover:text-sky-600 dark:hover:text-sky-400">{{ t('nav.contact') }}</RouterLink>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" class="grid size-9 place-items-center rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800" :aria-label="t('nav.toggleLang')" @click="toggleLang">
              {{ lang.toUpperCase() }}
            </button>
            <button type="button" class="grid size-9 place-items-center rounded border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800" :aria-label="t('nav.toggleTheme')" @click="toggleTheme">
              <svg v-if="isDark" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            </button>
            <button type="button" class="grid size-8 place-items-center rounded border border-slate-300 text-slate-700 md:hidden dark:border-slate-700 dark:text-slate-200" :aria-expanded="mobileMenuOpen" aria-controls="mobile-navigation" aria-label="Menu" @click="mobileMenuOpen = !mobileMenuOpen">
              <span aria-hidden="true">{{ mobileMenuOpen ? '×' : '☰' }}</span>
            </button>
          </div>
        </div>
      </nav>
      <Transition name="menu">
        <div v-if="mobileMenuOpen" id="mobile-navigation" class="flex flex-col gap-1 border-t border-slate-100 px-6 py-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300 md:hidden">
          <RouterLink to="/workspace" class="rounded px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800" @click="mobileMenuOpen = false">{{ t('nav.workspace') }}</RouterLink>
          <RouterLink to="/privacy" class="rounded px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800" @click="mobileMenuOpen = false">{{ t('nav.privacy') }}</RouterLink>
          <RouterLink to="/contact" class="rounded px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800" @click="mobileMenuOpen = false">{{ t('nav.contact') }}</RouterLink>
        </div>
      </Transition>
    </header>

    <main class="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
      <RouterView />
    </main>

    <footer class="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
      <div class="mx-auto max-w-7xl px-6 md:px-10 xl:px-6">
        <div class="flex flex-col items-center justify-between gap-5 py-6 sm:flex-row">
          <nav class="flex items-center gap-5 text-sm" aria-label="Footer navigation">
            <RouterLink to="/workspace" class="hover:text-sky-400">{{ t('nav.workspace') }}</RouterLink>
            <RouterLink to="/privacy" class="hover:text-sky-400">{{ t('nav.privacy') }}</RouterLink>
            <RouterLink to="/contact" class="hover:text-sky-400">{{ t('nav.contact') }}</RouterLink>
          </nav>
          <div class="flex items-center gap-5">
            <a href="https://github.com/omidbolandy" target="_blank" rel="noopener noreferrer" aria-label="GitHub" class="hover:text-sky-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.43 2.48 3.38 1.75.1-.73.39-1.23.7-1.52-2.47-.28-5.06-1.24-5.06-5.5 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.11-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.11 2.95.72.78 1.15 1.77 1.15 2.99 0 4.27-2.59 5.21-5.07 5.49.4.35.75 1.02.75 2.06v3.33c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/omid-bolandy" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" class="hover:text-sky-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.53v16.94c0 .85.69 1.53 1.55 1.53h16.9c.86 0 1.55-.68 1.55-1.53V3.53c0-.85-.69-1.53-1.55-1.53ZM7.93 18.5H4.97V9h2.96v9.5ZM6.45 7.7a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44ZM19 18.5h-2.96v-4.62c0-1.1-.02-2.51-1.53-2.51-1.54 0-1.78 1.2-1.78 2.43v4.7H9.77V9h2.84v1.3h.04c.4-.75 1.36-1.53 2.8-1.53 3 0 3.55 1.97 3.55 4.53v5.2Z"/>
              </svg>
            </a>
            <a href="https://t.me/obkWorksBot" target="_blank" rel="noopener noreferrer" aria-label="Telegram" class="hover:text-sky-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="m21.8 4.2-3.3 15.55c-.25 1.1-.9 1.37-1.82.85l-5.04-3.72-2.43 2.34c-.27.27-.5.5-1.02.5l.36-5.13 9.34-8.44c.4-.36-.09-.56-.61-.2L5.73 13.18.75 11.62c-1.08-.34-1.1-1.08.23-1.6L20.45 2.4c.9-.33 1.69.22 1.35 1.8Z"/>
              </svg>
            </a>
            <a href="mailto:omidbolandy@gmail.com" aria-label="Email" class="hover:text-sky-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2"></rect>
                <path d="m3 7 9 6 9-6"></path>
              </svg>
            </a>
          </div>
        </div>
        <div class="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400 sm:flex-row">
          <span v-if="lang === 'fa'" dir="rtl">
            <span dir="ltr">.obk | SLA Tracker  2026  ©</span> <span dir="ltr"></span>  تمامی حقوق محفوظ است. 
          </span>
          <span v-else dir="ltr">© 2026 obk | SLA Tracker. All rights reserved.</span>
          <span dir="auto">{{ lang === 'fa' ? 'ساخته‌شده توسط' : 'Built by' }} <a href="https://obkworks.tr" target="_blank" rel="noopener noreferrer" class="font-semibold text-sky-400 hover:text-sky-300">obkworks.tr</a></span>
        </div>
      </div>
    </footer>
    <BackToTopButton />
    <Analytics />
  </div>
</template>