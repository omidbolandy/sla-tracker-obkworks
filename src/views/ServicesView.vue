<script setup>
import { ref } from 'vue'
import ServiceCard from '../components/ServiceCard.vue'
import ConfirmActionModal from '../components/ConfirmActionModal.vue'
import ServiceForm from '../components/ServiceForm.vue'
import ToastNotification from '../components/ToastNotification.vue'
import { useServicesStore } from '../stores/services'
import { useLocale } from '../composables/useLocale'

const props = defineProps({
	embedded: {
		type: Boolean,
		default: false,
	},
})

const servicesStore = useServicesStore()
const isFormOpen = ref(false)
const editingService = ref(null)
const servicePendingDelete = ref(null)
const toastVisible = ref(false)
const toastMessage = ref('')
const toastType = ref('success')
const { t } = useLocale()

function showToast(message, type = 'success') {
	toastMessage.value = message
	toastType.value = type
	toastVisible.value = true
}

function openAddForm() {
	editingService.value = null
	isFormOpen.value = true
}

function openEditForm(service) {
	editingService.value = service
	isFormOpen.value = true
}

function closeForm() {
	isFormOpen.value = false
	editingService.value = null
}

function saveService(serviceData) {
	try {
		if (editingService.value) {
			servicesStore.editService(editingService.value.id, serviceData)
			showToast(t('toast.serviceEdited'))
		} else {
			servicesStore.addService(serviceData)
			showToast(t('toast.serviceAdded'))
		}
		closeForm()
	} catch {
		showToast(t('common.confirm'), 'error')
	}
}

function deleteService(service) {
	servicePendingDelete.value = service
}

function confirmDeleteService() {
	if (!servicePendingDelete.value) return

	try {
		servicesStore.deleteService(servicePendingDelete.value.id)
		showToast(t('toast.serviceDeleted'))
	} catch {
		showToast(t('common.confirm'), 'error')
	}

	servicePendingDelete.value = null
}

defineExpose({ openAddForm })
</script>

<template>
	<section id="services" aria-labelledby="services-heading">
		<header class="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
			<div>
				<p class="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-400">{{ t('services.management') }}</p>
				<h1 v-if="!props.embedded" id="services-heading" class="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{{ t('services.title') }}</h1>
				<h2 v-else id="services-heading" class="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">{{ t('services.title') }}</h2>
				<p class="mt-2 text-sm text-slate-600 dark:text-slate-400">
					{{ servicesStore.services.length }} {{ t('services.tracked') }}
				</p>
			</div>
			<button
				type="button"
				class="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-md bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 sm:self-auto"
				@click="openAddForm"
			>
				<span aria-hidden="true" class="text-lg leading-none">+</span>
				{{ t('services.addButton') }}
			</button>
		</header>

		<div v-if="servicesStore.services.length" class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
			<ServiceCard
				v-for="service in servicesStore.services"
				:key="service.id"
				:service="service"
				@edit="openEditForm"
				@delete="deleteService"
			/>
		</div>

		<div v-else class="mt-8 rounded-md border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
			<h2 class="text-lg font-semibold text-slate-900 dark:text-white">{{ t('services.emptyState') }}</h2>
			<p class="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">
				{{ t('services.emptyText') }}
			</p>
			<button
				type="button"
				class="mt-5 min-h-10 rounded border border-sky-700 px-4 text-sm font-semibold text-sky-800 hover:bg-sky-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-sky-500 dark:text-sky-300 dark:hover:bg-sky-950/40"
				@click="openAddForm"
			>
				{{ t('services.addFirst') }}
			</button>
		</div>

		<ToastNotification :message="toastMessage" :type="toastType" :visible="toastVisible" @close="toastVisible = false" />
		<ConfirmActionModal
			dialog-id="service-delete-confirm"
			:visible="Boolean(servicePendingDelete)"
			:title="t('services.deleteConfirmTitle')"
			:description="t('services.confirmDelete')"
			:cancel-label="t('services.deleteCancel')"
			:confirm-label="t('services.deleteConfirmAction')"
			variant="danger"
			@confirm="confirmDeleteService"
			@cancel="servicePendingDelete = null"
		/>
		<ServiceForm
			v-if="isFormOpen"
			:service="editingService"
			@save="saveService"
			@close="closeForm"
		/>
	</section>
</template>