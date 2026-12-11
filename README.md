# SLA Tracker

**SLA Tracker** is a client-side web app for managing services, recording downtime incidents, calculating monthly service-level agreement (SLA) performance, and exporting reports. It is part of the [obkworks.tr ecosystem](https://obkworks.tr) and is available at [sla.obkworks.tr](https://sla.obkworks.tr).

## Features

- **Unified workspace:** The [`/workspace`](https://sla.obkworks.tr/workspace) page brings together Services, Incidents, Overview, and Reports, with an onboarding guide for first-time users. The legacy `/dashboard` route redirects to `/workspace`.
- **Service and incident management:** Create, edit, and delete services and downtime incidents, with input validation and service/month filters. Tables are used on larger screens, with card layouts on mobile.
- **Monthly SLA reports:** Downtime intervals are clipped to the selected month and overlapping intervals are merged before uptime is calculated. SLA targets are kept within the 0–100% range. Review six-month trend charts and export monthly reports as PDF.
- **PDF and Persian support:** PDF reports support Persian/RTL text using the Vazirmatn font.
- **Bilingual, responsive interface:** Switch between English (LTR) and Persian (RTL), use dark or light theme, and navigate Gregorian report months with an up/down stepper limited to the current calendar year. Gregorian calendar guidance is provided for date and month controls.
- **Sample data:** Three sample services and six incidents are generated with dates relative to the current date. Sample data is seeded once on a first visit only when both service and incident stores are empty. Use **Load Sample Data** in the workspace to replace existing data on demand.

## Tech Stack and Data Storage

- Vue 3 with the Composition API and Vue Router
- Vite
- Tailwind CSS v3
- Pinia
- ApexCharts and `vue3-apexcharts`
- jsPDF and `jspdf-autotable`
- `date-fns`

The app runs entirely in the browser and does not require a backend server. Services, incidents, preferences, and the sample-data seed flag are persisted in browser `localStorage`. That data remains in the current browser profile and is not synchronized to a server or across devices. Clearing browser storage removes locally saved app data.

## Getting Started

Use a recent Node.js installation with npm.

```bash
npm install
npm run dev
```

Vite prints a local development URL after the server starts.

Create a production build with:

```bash
npm run build
```

The static production output is written to `dist/`. To serve that build locally, run:

```bash
npm run preview
```

## Project Links

- Website: [sla.obkworks.tr](https://sla.obkworks.tr)
- Workspace: [sla.obkworks.tr/workspace](https://sla.obkworks.tr/workspace)
- Main site and ecosystem: [obkworks.tr](https://obkworks.tr)

## Author and Contact

**Omid Bolandy Natag**

- Gmail: [omidbolandy@gmail.com](mailto:omidbolandy@gmail.com)
- GitHub: [github.com/omidbolandy](https://github.com/omidbolandy)
- LinkedIn: [linkedin.com/in/omid-bolandy](https://www.linkedin.com/in/omid-bolandy)
- Telegram Bot: [t.me/obkWorksBot](https://t.me/obkWorksBot)
- Main site: [obkworks.tr](https://obkworks.tr)
