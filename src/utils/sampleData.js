import { addMonths, format, startOfMonth, subMonths } from 'date-fns'

export const SAMPLE_SEED_KEY = 'sla_sample_seeded'

const STORAGE_KEYS = ['sla_services', 'sla_incidents', SAMPLE_SEED_KEY]

function getIncidentStart(monthOffset, day, hour, now) {
	const monthStart = addMonths(startOfMonth(now), monthOffset)
	const incidentDate = new Date(monthStart.getFullYear(), monthStart.getMonth(), day, hour)

	if (monthOffset === 0 && incidentDate > now) {
		incidentDate.setDate(Math.max(1, now.getDate() - 1))
	}

	if (monthOffset === 0 && incidentDate.toDateString() === now.toDateString()) {
		incidentDate.setHours(Math.min(hour, Math.max(0, now.getHours() - 1)), 0, 0, 0)
	}

	return incidentDate
}

export function createSampleData(now = new Date()) {
	const contractStart = (monthsAgo) => format(subMonths(startOfMonth(now), monthsAgo), 'yyyy-MM')
	const services = [
		{ id: crypto.randomUUID(), name: 'Core Application Server', type: 'Server', slaTarget: 99.9, contractStart: contractStart(4) },
		{ id: crypto.randomUUID(), name: 'HQ Fiber Uplink', type: 'Internet', slaTarget: 99.5, contractStart: contractStart(5) },
		{ id: crypto.randomUUID(), name: 'Office SIP & VoIP Gateway', type: 'VoIP', slaTarget: 99.0, contractStart: contractStart(4) },
	]
	const incidentDefinitions = [
		{ serviceIndex: 0, monthOffset: -2, day: 5, hour: 10, duration: 45, reason: 'Scheduled kernel and security patch reboot' },
		{ serviceIndex: 0, monthOffset: 0, day: 5, hour: 10, duration: 20, reason: 'Database connection pool saturation' },
		{ serviceIndex: 1, monthOffset: -1, day: 18, hour: 14, duration: 180, reason: 'ISP upstream fiber cut' },
		{ serviceIndex: 1, monthOffset: 0, day: 18, hour: 14, duration: 35, reason: 'Edge router BGP flap' },
		{ serviceIndex: 2, monthOffset: -3, day: 5, hour: 10, duration: 50, reason: 'SIP trunk registration timeout' },
		{ serviceIndex: 2, monthOffset: -1, day: 5, hour: 10, duration: 25, reason: 'Voice VLAN QoS misconfiguration' },
	]
	const incidents = incidentDefinitions.map(({ serviceIndex, monthOffset, day, hour, duration, reason }) => {
		const start = getIncidentStart(monthOffset, day, hour, now)
		const end = new Date(start.getTime() + duration * 60_000)

		return {
			id: crypto.randomUUID(),
			serviceId: services[serviceIndex].id,
			startTime: start.toISOString(),
			endTime: end.toISOString(),
			duration: Math.round((end.getTime() - start.getTime()) / 60_000),
			reason,
		}
	})

	return { services, incidents }
}

export function persistSampleData(data) {
	const values = [
		JSON.stringify(data.services),
		JSON.stringify(data.incidents),
		'true',
	]
	const previousValues = STORAGE_KEYS.map((key) => localStorage.getItem(key))

	try {
		STORAGE_KEYS.forEach((key, index) => localStorage.setItem(key, values[index]))
	} catch (error) {
		const rollbackErrors = []
		STORAGE_KEYS.forEach((key, index) => {
			try {
				if (previousValues[index] === null) localStorage.removeItem(key)
				else localStorage.setItem(key, previousValues[index])
			} catch (rollbackError) {
				rollbackErrors.push(rollbackError)
			}
		})

		if (rollbackErrors.length) {
			throw new AggregateError([error, ...rollbackErrors], 'Could not save or restore sample data.')
		}
		throw error
	}
}

export function isStoredListEmpty(key) {
	const storedValue = localStorage.getItem(key)
	if (storedValue === null || storedValue === '') return true

	try {
		const parsedValue = JSON.parse(storedValue)
		return Array.isArray(parsedValue) && parsedValue.length === 0
	} catch {
		return false
	}
}
