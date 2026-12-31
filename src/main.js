import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { CCU } from './ccu.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

const onOff = (value) => (value === undefined ? undefined : value ? 'On' : 'Off')

export default class DISInstance extends InstanceBase {
	/** @type {CCU | undefined} */
	device

	#variables = {}

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		const { structure, presets } = getPresets(this.label)
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new CCU(
			{ host: config.host },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
				onSeats: (seats) => this.#showSeats(seats),
			},
		)
		this.checkAllFeedbacks()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	#showSeats(seats) {
		const added = seats.filter((seat) => !(`seat_${seat}_state` in this.#variables))
		for (const seat of added) {
			this.#variables[`seat_${seat}_state`] = { name: `Seat ${seat} State` }
			this.#variables[`seat_${seat}_name`] = { name: `Seat ${seat} Name` }
			this.#variables[`seat_${seat}_micstatus`] = { name: `Seat ${seat} Mic Status` }
			this.#variables[`seat_${seat}_micrequest`] = { name: `Seat ${seat} Mic Request` }
		}
		if (added.length) this.setVariableDefinitions(this.#variables)

		const values = {}
		for (const seat of seats) {
			const { state, name, mic, request } = this.device.seats.get(seat)
			values[`seat_${seat}_state`] = state
			values[`seat_${seat}_name`] = name
			values[`seat_${seat}_micstatus`] = onOff(mic)
			values[`seat_${seat}_micrequest`] = onOff(request)
		}
		this.setVariableValues(values)
		this.checkFeedbacks('seat_state', 'mic', 'mic_request')
	}
}
