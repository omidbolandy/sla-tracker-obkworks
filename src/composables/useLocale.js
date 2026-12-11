import { ref } from 'vue'
import en from '../locales/en'
import fa from '../locales/fa'

const initialLang = localStorage.getItem('sla_lang') === 'fa' ? 'fa' : 'en'
const lang = ref(initialLang)
const locales = { en, fa }

function getByDotNotation(source, key) {
	const normalizedKey = key.replace(/\[(\d+)\]/g, '.$1')
	return normalizedKey.split('.').reduce((value, segment) => value?.[segment], source)
}

export function useLocale() {
	function t(key) {
		return getByDotNotation(locales[lang.value], key)
			?? getByDotNotation(locales.en, key)
			?? key
	}

	function toggleLang() {
		lang.value = lang.value === 'en' ? 'fa' : 'en'
		localStorage.setItem('sla_lang', lang.value)
		applyLocaleDocumentState()
	}

	function applyLocaleDocumentState() {
		document.documentElement.lang = lang.value
		document.documentElement.dir = lang.value === 'fa' ? 'rtl' : 'ltr'
	}

	applyLocaleDocumentState()

	return { lang, t, toggleLang }
}
