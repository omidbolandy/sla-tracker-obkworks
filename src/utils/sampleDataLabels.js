const sampleLabelKeys = {
	'Core Application Server': 'sampleData.services.coreApplicationServer',
	'HQ Fiber Uplink': 'sampleData.services.hqFiberUplink',
	'Office SIP & VoIP Gateway': 'sampleData.services.officeVoipGateway',
	'Scheduled kernel and security patch reboot': 'sampleData.incidents.kernelPatchReboot',
	'Database connection pool saturation': 'sampleData.incidents.databasePoolSaturation',
	'ISP upstream fiber cut': 'sampleData.incidents.ispFiberCut',
	'Edge router BGP flap': 'sampleData.incidents.edgeRouterBgpFlap',
	'SIP trunk registration timeout': 'sampleData.incidents.sipRegistrationTimeout',
	'Voice VLAN QoS misconfiguration': 'sampleData.incidents.voiceVlanQos',
}

export function getSampleDataLabel(value, translate) {
	const text = String(value ?? '')
	const key = sampleLabelKeys[text]
	return key ? translate(key) : text
}

export function getSampleDataSourceLabel(value, translate) {
	const text = String(value ?? '')
	for (const [source, key] of Object.entries(sampleLabelKeys)) {
		if (translate(key) === text) return source
	}

	return text
}
