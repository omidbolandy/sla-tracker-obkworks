<script setup>
import { autoTable } from 'jspdf-autotable'
import { jsPDF } from 'jspdf'
import { containsPersianArabic, registerPersianFont } from '../utils/pdfFont'

const props = defineProps({
	serviceName: { type: String, required: true },
	filenameServiceName: { type: String, default: '' },
	period: { type: String, required: true },
	uptimePercent: { type: Number, required: true },
	downtimeMinutes: { type: Number, required: true },
	incidentCount: { type: Number, required: true },
	slaTarget: { type: Number, required: true },
	incidents: { type: Array, default: () => [] },
})

const title = 'SLA Monthly Report'
const emptyMessage = 'No incidents recorded'
const leftMargin = 14
const rightMargin = 14

function safeNumber(value) {
	const number = Number(value)
	return Number.isFinite(number) ? number : 0
}

function displayValue(value, fallback) {
	const text = String(value ?? '').trim()
	return text || fallback
}

function formatNumber(value) {
	return safeNumber(value).toLocaleString('en-US', { maximumFractionDigits: 3 })
}

function formatDowntime(value) {
	const minutes = Math.max(0, Math.round(safeNumber(value)))
	const hours = Math.floor(minutes / 60)
	const remainingMinutes = minutes % 60
	return `${hours}h ${remainingMinutes}m (${minutes} min)`
}

function formatDateTime(value) {
	const date = new Date(value)
	if (!value || Number.isNaN(date.getTime())) return '—'
	return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function sanitizeFilenamePart(value) {
	return String(value ?? '')
		.normalize('NFKC')
		.toLocaleLowerCase('en-US')
		.replace(/[^\p{L}\p{N}]+/gu, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60) || 'unknown'
}

function drawText(doc, text, x, y, fontName, { fontSize = 10, fontStyle = 'normal', color = [30, 41, 59], align } = {}) {
	const value = String(text ?? '')
	const rtl = containsPersianArabic(value)
	const textAlign = rtl ? 'right' : align ?? 'left'

	doc.setR2L(rtl)
	doc.setFont(fontName ?? 'helvetica', fontName ? 'normal' : fontStyle)
	doc.setFontSize(fontSize)
	doc.setTextColor(...color)
	doc.text(value, rtl ? doc.internal.pageSize.getWidth() - rightMargin : x, y, {
		align: textAlign,
		isInputRtl: rtl,
		isOutputRtl: rtl,
		maxWidth: doc.internal.pageSize.getWidth() - leftMargin - rightMargin,
	})
	doc.setR2L(false)
}

function buildPdf(doc, fontName, serviceName, period, generatedAt, incidents, hasRtl) {
	const pageWidth = doc.internal.pageSize.getWidth()
	const pageHeight = doc.internal.pageSize.getHeight()
	const contentWidth = pageWidth - leftMargin - rightMargin

	drawText(doc, title, leftMargin, 20, null, { fontSize: 19, fontStyle: 'bold', color: [15, 23, 42] })
	drawText(doc, `Service: ${serviceName}`, leftMargin, 30, fontName, { fontSize: 10 })
	drawText(doc, `Period: ${period}`, leftMargin, 37, fontName, { fontSize: 10 })
	drawText(doc, `Generated: ${generatedAt}`, leftMargin, 44, fontName, { fontSize: 9, color: [100, 116, 139] })

	doc.setDrawColor(203, 213, 225)
	doc.setLineWidth(0.35)
	doc.line(leftMargin, 50, pageWidth - rightMargin, 50)

	const summaryTop = 57
	const summaryRowHeight = 16
	const columnWidth = contentWidth / 2
	const summaryItems = [
		['Uptime %', `${formatNumber(props.uptimePercent)}%`],
		['SLA Target %', `${formatNumber(props.slaTarget)}%`],
		['Downtime', formatDowntime(props.downtimeMinutes)],
		['Incidents', String(Math.max(0, Math.round(safeNumber(props.incidentCount))))],
	]

	doc.setDrawColor(226, 232, 240)
	doc.setLineWidth(0.25)
	doc.line(leftMargin, summaryTop + summaryRowHeight, pageWidth - rightMargin, summaryTop + summaryRowHeight)
	doc.line(pageWidth / 2, summaryTop + 1, pageWidth / 2, summaryTop + summaryRowHeight * 2 - 1)

	summaryItems.forEach(([label, value], index) => {
		const row = Math.floor(index / 2)
		const column = index % 2
		const x = leftMargin + column * columnWidth + 4
		const y = summaryTop + row * summaryRowHeight
		drawText(doc, label, x, y + 6, fontName, { fontSize: 8, color: [100, 116, 139] })
		doc.setR2L(false)
		doc.setFont(fontName ?? 'helvetica', fontName ? 'normal' : 'bold')
		doc.setFontSize(11)
		doc.setTextColor(15, 23, 42)
		doc.text(value, x + columnWidth - 8, y + 12, { align: 'right' })
	})

	drawText(doc, 'Incidents', leftMargin, summaryTop + summaryRowHeight * 2 + 13, fontName, { fontSize: 12, fontStyle: 'bold', color: [15, 23, 42] })

	const rows = incidents.length
		? incidents.map((incident, index) => [
			String(index + 1),
			formatDateTime(incident.startTime),
			formatDateTime(incident.endTime),
			String(Math.max(0, Math.round(safeNumber(incident.duration)))),
			displayValue(incident.reason, '—'),
		])
		: [['', '', '', '', emptyMessage]]

	autoTable(doc, {
		startY: summaryTop + summaryRowHeight * 2 + 17,
		margin: { left: leftMargin, right: rightMargin, top: 14, bottom: 18 },
		head: [['#', 'Start Time', 'End Time', 'Duration (min)', 'Reason']],
		body: rows,
		theme: 'striped',
		styles: {
			font: fontName ?? 'helvetica',
			fontStyle: fontName ? 'normal' : 'normal',
			fontSize: 8,
			cellPadding: 2.5,
			overflow: 'linebreak',
			lineColor: [226, 232, 240],
			lineWidth: 0.15,
			textColor: [51, 65, 85],
			valign: 'middle',
		},
		headStyles: {
			fillColor: [15, 118, 110],
			textColor: [255, 255, 255],
			fontStyle: fontName ? 'normal' : 'bold',
		},
		alternateRowStyles: { fillColor: [248, 250, 252] },
		columnStyles: {
			0: { cellWidth: 9, halign: 'center' },
			1: { cellWidth: 38, halign: 'center' },
			2: { cellWidth: 38, halign: 'center' },
			3: { cellWidth: 25, halign: 'center' },
			4: { cellWidth: 'auto', halign: 'left' },
		},
		didParseCell(data) {
			const cellText = Array.isArray(data.cell.text) ? data.cell.text.join(' ') : String(data.cell.text ?? '')
			if (data.section === 'head' && fontName) {
				data.cell.styles.font = 'helvetica'
				data.cell.styles.fontStyle = 'bold'
			}
			if (containsPersianArabic(cellText)) data.cell.styles.halign = 'right'
		},
		willDrawCell(data) {
			const cellText = Array.isArray(data.cell.text) ? data.cell.text.join(' ') : String(data.cell.text ?? '')
			doc.setR2L(containsPersianArabic(cellText))
		},
		didDrawCell() {
			doc.setR2L(false)
		},
	})

	doc.setR2L(false)
	const pageCount = doc.getNumberOfPages()
	for (let page = 1; page <= pageCount; page += 1) {
		doc.setPage(page)
		doc.setFont('helvetica', 'normal')
		doc.setFontSize(8)
		doc.setTextColor(100, 116, 139)
		doc.text('Generated by SLA Tracker', leftMargin, pageHeight - 8)
		doc.text(`Page ${page} of ${pageCount}`, pageWidth - rightMargin, pageHeight - 8, { align: 'right' })
	}

	if (hasRtl) doc.setR2L(false)
}

async function exportPDF() {
	try {
		const serviceName = displayValue(props.serviceName, 'Unnamed service')
		const period = displayValue(props.period, 'Unknown period')
		const incidents = Array.isArray(props.incidents) ? props.incidents : []
		const texts = [title, serviceName, period, ...incidents.map((incident) => incident?.reason ?? '')]
		if (!incidents.length) texts.push(emptyMessage)
		const hasRtl = texts.some(containsPersianArabic)

		const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
		const fontName = hasRtl ? await registerPersianFont(doc) : null
		const generatedAt = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())
		buildPdf(doc, fontName, serviceName, period, generatedAt, incidents, hasRtl)

		const filename = `sla-report-${sanitizeFilenamePart(props.filenameServiceName || serviceName)}-${sanitizeFilenamePart(period)}.pdf`
		doc.save(filename)

		return filename
	} catch (error) {
		console.error('Unable to export SLA report.', error)
		return null
	}
}

defineExpose({ exportPDF })
</script>

<template><span class="hidden" aria-hidden="true"></span></template>