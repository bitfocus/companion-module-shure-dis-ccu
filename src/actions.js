import { SEAT } from './options.js'

const levels = (count, label) => Array.from({ length: count }, (_, i) => ({ id: `${i}`, label: label(i) }))
const PRIORITIES = levels(6, (i) => `Priority ${i}${{ 0: ' (lowest)', 5: ' (highest)' }[i] ?? ''}`)
const ATTENUATIONS = levels(7, (i) => `${i}dB`)

export function getActions(instance) {
	const command = (name, command) => ({ name, options: [], callback: () => instance.device?.send(command) })
	const seat = (name, command) => ({
		name,
		options: [SEAT],
		callback: ({ options }) => instance.device?.send(`${command} ${options.seat}`),
	})
	const seatLevel = (name, command, id, label, choices) => ({
		name,
		options: [SEAT, { type: 'dropdown', id, label, default: '0', choices }],
		callback: ({ options }) => instance.device?.send(`${command} ${options.seat} ${options[id]}`),
	})
	return {
		mic_on: seat('Turn Mic On By Seat Number', 'mic_on'),
		mic_off: seat('Turn Mic Off By Seat Number', 'mic_off'),
		mic_toggle: {
			name: 'Toggle Mic On or Off By Seat Number',
			options: [SEAT],
			callback: ({ options: { seat } }) =>
				instance.device?.send(`${instance.device.seats.get(seat)?.mic ? 'mic_off' : 'mic_on'} ${seat}`),
		},
		mic_request_on: seat('Request Mic On By Seat Number', 'mic_request_on'),
		mic_request_off: seat('Request Mic Off By Seat Number', 'mic_request_off'),
		mic_all_off: command('Turn All Mics Off', 'mic_all_off'),
		mic_all_delegates_off: command('Turn All Delegate Mics Off', 'mic_all_delegates_off'),
		mic_mute_all: command('Mute All Delegate Mics', 'mic_mute_all activate'),
		mic_unmute_all: command('Unmute All Delegate Mics', 'mic_mute_all deactivate'),
		mic_priority: seatLevel('Set Mic Priority', 'mic_priority', 'priority', 'Priority', PRIORITIES),
		mic_speaker_attenuation: seatLevel(
			'Set Mic Speaker Attenuation',
			'mic_speaker_attenuation',
			'attenuation',
			'Attenuation',
			[...ATTENUATIONS, { id: '7', label: 'Off' }],
		),
		mic_attenuation: seatLevel('Set Mic Attenuation', 'mic_attenuation', 'attenuation', 'Attenuation', ATTENUATIONS),
	}
}
