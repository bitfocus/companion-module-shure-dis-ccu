import { combineRgb } from '@companion-module/base'
import { DEFAULT_STYLES, SEAT_STATE_COLOURS } from './feedbacks.js'

const SEATS = 50
const BLACK = combineRgb(0, 0, 0)

/** @param {string} label of the connection, for its variables */
export function getPresets(label) {
	const seat = { isExpression: true, value: '$(local:seat)' }
	return {
		presets: {
			seat: {
				type: 'simple',
				name: 'Toggle the mic of a seat',
				style: {
					text: `$(local:seat) - $(${label}:seat_$(local:seat)_name)`,
					size: 14,
					color: combineRgb(255, 255, 255),
					bgcolor: BLACK,
				},
				steps: [{ down: [{ actionId: 'mic_toggle', options: { seat } }], up: [] }],
				feedbacks: [
					{ feedbackId: 'seat_state', options: { seat, ...SEAT_STATE_COLOURS } },
					{ feedbackId: 'mic_request', options: { seat }, style: { color: BLACK, bgcolor: combineRgb(0, 255, 0) } },
					{ feedbackId: 'mic', options: { seat }, style: DEFAULT_STYLES.mic },
				],
				localVariables: [{ variableType: 'simple', variableName: 'seat', startupValue: 1 }],
			},
		},
		structure: [
			{
				id: 'seats',
				name: 'Seats',
				definitions: [
					{
						id: 'seat',
						name: 'Toggle the mic of a seat',
						type: 'template',
						presetId: 'seat',
						templateVariableName: 'seat',
						templateValues: Array.from({ length: SEATS }, (_, i) => ({ name: `Seat ${i + 1}`, value: i + 1 })),
					},
				],
			},
		],
	}
}
