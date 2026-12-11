import { defineStore } from 'pinia'

const STORAGE_KEY = 'sla_services'

function loadServices() {
  try {
    const storedServices = localStorage.getItem(STORAGE_KEY)
    if (!storedServices) return []

    const services = JSON.parse(storedServices)
    return Array.isArray(services) ? services : []
  } catch {
    return []
  }
}

export const useServicesStore = defineStore('services', {
  state: () => ({
    services: loadServices(),
  }),
  actions: {
    persistServices() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.services))
    },
    addService(serviceData) {
      const target = Number(serviceData.slaTarget)
      const service = {
        id: crypto.randomUUID(),
        name: String(serviceData.name).trim(),
        type: serviceData.type,
        slaTarget: Number.isFinite(target) ? Math.min(100, Math.max(0, target)) : 0,
        contractStart: serviceData.contractStart,
      }

      this.services.push(service)
      this.persistServices()
      return service
    },
    editService(id, updatedData) {
      const target = Number(updatedData.slaTarget)
      const serviceIndex = this.services.findIndex((service) => service.id === id)

      if (serviceIndex !== -1) {
        this.services[serviceIndex] = {
          ...this.services[serviceIndex],
          ...updatedData,
          id,
          name: String(updatedData.name).trim(),
          slaTarget: Number.isFinite(target) ? Math.min(100, Math.max(0, target)) : 0,
        }
      }

      this.persistServices()
    },
    deleteService(id) {
      this.services = this.services.filter((service) => service.id !== id)
      this.persistServices()
    },
  },
})