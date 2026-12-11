import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useIncidentsStore } from './stores/incidents'
import { useServicesStore } from './stores/services'
import { createSampleData, isStoredListEmpty, persistSampleData, SAMPLE_SEED_KEY } from './utils/sampleData'
import './style.css'

const darkModePreference = localStorage.getItem('sla_darkmode') ?? 'true'
document.documentElement.classList.toggle('dark', darkModePreference === 'true')

const savedLang = localStorage.getItem('sla_lang') === 'fa' ? 'fa' : 'en'
document.documentElement.lang = savedLang
document.documentElement.dir = savedLang === 'fa' ? 'rtl' : 'ltr'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)

const servicesStore = useServicesStore(pinia)
const incidentsStore = useIncidentsStore(pinia)
if (localStorage.getItem(SAMPLE_SEED_KEY) === null) {
	if (isStoredListEmpty('sla_services') && isStoredListEmpty('sla_incidents')) {
		const sampleData = createSampleData()
		persistSampleData(sampleData)
		servicesStore.services = sampleData.services
		incidentsStore.incidents = sampleData.incidents
	} else {
		localStorage.setItem(SAMPLE_SEED_KEY, 'true')
	}
}

app.use(router).mount('#app')