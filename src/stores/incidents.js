import { defineStore } from 'pinia'

const STORAGE_KEY = 'sla_incidents'

function loadIncidents() {
  try {
    const storedIncidents = localStorage.getItem(STORAGE_KEY)
    if (!storedIncidents) return []

    const incidents = JSON.parse(storedIncidents)
    return Array.isArray(incidents) ? incidents : []
  } catch {
    return []
  }
}

function calculateDuration(startTime, endTime) {
  return Math.round((new Date(endTime) - new Date(startTime)) / 60000)
}

export const useIncidentsStore = defineStore('incidents', {
  state: () => ({
    incidents: loadIncidents(),
  }),
  actions: {
    persistIncidents() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.incidents))
    },
    addIncident(incidentData) {
      const incident = {
        id: crypto.randomUUID(),
        serviceId: incidentData.serviceId,
        startTime: incidentData.startTime,
        endTime: incidentData.endTime,
        duration: calculateDuration(incidentData.startTime, incidentData.endTime),
        reason: String(incidentData.reason ?? ''),
      }

      this.incidents.push(incident)
      this.persistIncidents()
      return incident
    },
    editIncident(id, updatedData) {
      const incidentIndex = this.incidents.findIndex((incident) => incident.id === id)

      if (incidentIndex !== -1) {
        this.incidents[incidentIndex] = {
          ...this.incidents[incidentIndex],
          ...updatedData,
          id,
          reason: String(updatedData.reason ?? ''),
          duration: calculateDuration(updatedData.startTime, updatedData.endTime),
        }
      }

      this.persistIncidents()
    },
    deleteIncident(id) {
      this.incidents = this.incidents.filter((incident) => incident.id !== id)
      this.persistIncidents()
    },
  },
})