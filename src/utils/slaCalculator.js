import { addMonths, differenceInMinutes, format, getMonth, getYear, startOfMonth, subMonths } from 'date-fns'

function getMonthStart(year, month) {
	let selectedYear = Number(year)
	let selectedMonth = Number(month)

	if (typeof month === 'string' && /^\d{4}-\d{2}$/.test(month)) {
		selectedYear = Number(month.slice(0, 4))
		selectedMonth = Number(month.slice(5, 7))
	}

	if (!Number.isInteger(selectedYear) || !Number.isInteger(selectedMonth) || selectedMonth < 1 || selectedMonth > 12) {
		throw new RangeError('Provide a valid year and month (1-12 or YYYY-MM).')
	}

	return startOfMonth(new Date(selectedYear, selectedMonth - 1, 1))
}

export function calculateSLA(serviceId, year, month, services, incidents) {
	const monthStart = getMonthStart(year, month)
	const monthEnd = startOfMonth(addMonths(monthStart, 1))
	const totalMinutes = differenceInMinutes(monthEnd, monthStart)
	const clippedIntervals = incidents
		.filter((incident) => incident.serviceId === serviceId)
		.flatMap((incident) => {
			const incidentStart = new Date(incident.startTime)
			const incidentEnd = new Date(incident.endTime)
			if (!Number.isFinite(incidentStart.getTime()) || !Number.isFinite(incidentEnd.getTime())) return []

			const clippedStart = new Date(Math.max(incidentStart.getTime(), monthStart.getTime()))
			const clippedEnd = new Date(Math.min(incidentEnd.getTime(), monthEnd.getTime()))
			return clippedEnd > clippedStart ? [{ start: clippedStart, end: clippedEnd }] : []
		})
		.sort((first, second) => first.start - second.start)

	let downtimeMinutes = 0
	if (clippedIntervals.length) {
		let mergedStart = clippedIntervals[0].start
		let mergedEnd = clippedIntervals[0].end

		for (const interval of clippedIntervals.slice(1)) {
			if (interval.start <= mergedEnd) {
				if (interval.end > mergedEnd) mergedEnd = interval.end
			} else {
				downtimeMinutes += differenceInMinutes(mergedEnd, mergedStart)
				mergedStart = interval.start
				mergedEnd = interval.end
			}
		}

		downtimeMinutes += differenceInMinutes(mergedEnd, mergedStart)
	}

	const rawPercent = totalMinutes > 0 ? ((totalMinutes - downtimeMinutes) / totalMinutes) * 100 : 100
	const uptimePercent = Math.round(Math.min(100, Math.max(0, rawPercent)) * 1000) / 1000
	const service = services.find((item) => item.id === serviceId)
	const targetValue = Number(service?.slaTarget ?? 99)
	const slaTarget = Number.isFinite(targetValue) ? targetValue : 99
	const status = uptimePercent >= slaTarget
		? 'ok'
		: uptimePercent >= slaTarget - 0.5
			? 'warning'
			: 'critical'

	return {
		uptimePercent,
		downtimeMinutes,
		incidentCount: clippedIntervals.length,
		slaTarget,
		status,
		totalMinutes,
	}
}

export function getLastSixMonthsRange(year, month) {
	const selectedMonth = getMonthStart(year, month)

	return Array.from({ length: 6 }, (_, index) => {
		const date = startOfMonth(subMonths(selectedMonth, 5 - index))
		return {
			year: getYear(date),
			month: getMonth(date) + 1,
			label: format(date, 'MMM yyyy'),
		}
	})
}
