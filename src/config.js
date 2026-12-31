export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the CCU',
			width: 8,
			default: '192.168.0.1',
			minLength: 1,
		},
	]
}
