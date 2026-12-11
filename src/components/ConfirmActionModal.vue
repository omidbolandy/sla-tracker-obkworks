<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useLocale } from '../composables/useLocale'

const props = defineProps({
	visible: {
		type: Boolean,
		default: false,
	},
	title: { type: String, required: true },
	description: { type: String, required: true },
	cancelLabel: { type: String, required: true },
	confirmLabel: { type: String, required: true },
	dialogId: { type: String, required: true },
	variant: { type: String, default: 'primary' },
})

const emit = defineEmits(['confirm', 'cancel'])
const { lang, t } = useLocale()

function handleKeydown(event) {
	if (props.visible && event.key === 'Escape') emit('cancel')
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
	<Teleport to="body">
		<Transition
			enter-active-class="transition-opacity duration-200"
			enter-from-class="opacity-0"
			enter-to-class="opacity-100"
			leave-active-class="transition-opacity duration-150"
			leave-from-class="opacity-100"
			leave-to-class="opacity-0"
		>
			<div
				v-if="visible"
				class="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
				@click.self="emit('cancel')"
			>
				<section
					role="alertdialog"
					aria-modal="true"
					:aria-labelledby="`${dialogId}-title`"
					:aria-describedby="`${dialogId}-description`"
					class="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-950/20 dark:border-slate-700 dark:bg-slate-900"
					:dir="lang === 'fa' ? 'rtl' : 'ltr'"
				>
					<div
						class="h-1.5"
						:class="variant === 'danger' ? 'bg-gradient-to-r from-rose-500 via-red-500 to-orange-400' : 'bg-gradient-to-r from-sky-500 via-sky-600 to-cyan-400'"
					></div>
					<div class="p-6 sm:p-7">
						<div class="flex items-start gap-4">
							<div
								class="grid size-12 shrink-0 place-items-center rounded-xl"
								:class="variant === 'danger' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'"
							>
								<svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
									<path v-if="variant === 'danger'" stroke-linecap="round" stroke-linejoin="round" d="M12 9v4m0 4h.01M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
									<path v-else stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" />
								</svg>
							</div>
							<div class="min-w-0 pt-0.5">
								<h2 :id="`${dialogId}-title`" class="text-lg font-semibold text-slate-950 dark:text-white">
									{{ title }}
								</h2>
								<p :id="`${dialogId}-description`" class="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
									{{ description }}
								</p>
							</div>
						</div>
						<div class="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
							<button
								type="button"
								class="min-h-10 rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
								@click="emit('cancel')"
							>
								{{ cancelLabel }}
							</button>
							<button
								type="button"
								class="min-h-10 rounded-lg px-4 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
								:class="variant === 'danger'
									? 'bg-rose-700 hover:bg-rose-800 focus-visible:outline-rose-600 dark:bg-rose-500 dark:text-slate-950 dark:hover:bg-rose-400'
									: 'bg-sky-700 hover:bg-sky-800 focus-visible:outline-sky-600 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'"
								@click="emit('confirm')"
							>
								{{ confirmLabel }}
							</button>
						</div>
					</div>
				</section>
			</div>
		</Transition>
	</Teleport>
</template>
