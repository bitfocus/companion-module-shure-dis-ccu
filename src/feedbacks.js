import { combineRgb } from '@companion-module/base'
import { SEAT } from './options.js'

const WHITE = combineRgb(255, 255, 255)
const BLACK = combineRgb(0, 0, 0)

export const DEFAULT_STYLES = {
	mic: { color: WHITE, bgcolor: combineRgb(255, 0, 0) },
	mic_request: { color: BLACK, bgcolor: WHITE },
}
export const SEAT_STATE_COLOURS = {
	fg_active: WHITE,
	bg_active: combineRgb(87, 87, 87),
	fg_passive: BLACK,
	bg_passive: combineRgb(102, 0, 102),
}

export function getFeedbacks(instance) {
	const seat = (options) => instance.device?.seats.get(options.seat)
	const colour = (id, label) => ({ type: 'colorpicker', id, label, default: SEAT_STATE_COLOURS[id] })
	return {
		seat_state: {
			type: 'advanced',
			name: 'Colour by seat state (active or passive)',
			affectedProperties: ['color', 'bgcolor'],
			options: [
				SEAT,
				colour('fg_active', 'Text colour when active'),
				colour('bg_active', 'Background colour when active'),
				colour('fg_passive', 'Text colour when passive'),
				colour('bg_passive', 'Background colour when passive'),
			],
			callback: ({ options }) => {
				const state = seat(options)?.state
				return state ? { color: options[`fg_${state}`], bgcolor: options[`bg_${state}`] } : {}
			},
		},
		mic_request: {
			type: 'boolean',
			name: 'Mic is requested',
			defaultStyle: DEFAULT_STYLES.mic_request,
			options: [SEAT],
			callback: ({ options }) => seat(options)?.request ?? false,
		},
		mic: {
			type: 'boolean',
			name: 'Mic is on',
			defaultStyle: DEFAULT_STYLES.mic,
			options: [SEAT],
			callback: ({ options }) => seat(options)?.mic ?? false,
		},
	}
}
