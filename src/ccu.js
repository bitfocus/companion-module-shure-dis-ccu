import { InstanceStatus, TCPHelper } from '@companion-module/base'

const PORT = 3142

/**
 * @typedef {object} Seat
 * @property {'active' | 'passive'} [state]
 * @property {string} [name]
 * @property {boolean} [mic]
 * @property {boolean} [request]
 */

export class CCU {
	/** @type {Map<number, Seat>} */
	seats = new Map()

	#tcp
	#events
	#received = ''

	/**
	 * @param {{ host: string }} options
	 * @param {{ onStatus: Function, onLog: Function, onSeats: Function }} events
	 */
	constructor({ host }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the CCU')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, PORT)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onLog('debug', `Network error: ${err.message}`))
		this.#tcp.on('connect', () => {
			this.#received = ''
			this.send('mic_status')
		})
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	/** @param {string} command */
	send(command) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#tcp.sendAsync(`${command}\r\n`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		const lines = (this.#received + text).split('\n')
		this.#received = lines.pop()
		const changed = new Set()
		for (const line of lines) {
			this.#events.onLog('debug', `Received: ${line.trim()}`)
			const [seat, change] = parseSeat(line.trim()) ?? []
			if (seat) {
				this.seats.set(seat, { ...this.seats.get(seat), ...change })
				changed.add(seat)
			}
			const [, error] = /command_error (.*)/.exec(line) ?? []
			if (error) this.#events.onLog('error', `The CCU refused a command: ${error.trim()}`)
		}
		if (changed.size) this.#events.onSeats([...changed])
	}
}

/** @returns {[number, Seat] | undefined} */
export function parseSeat(line) {
	const [, seat, state, name] = /seat_state (\d+) (active|passive) ?(.*)/.exec(line) ?? []
	if (seat) return [Number(seat), { state, name }]
	const [, request, on, micSeat] = /mic_(request_)?(on|off) (\d+)/.exec(line) ?? []
	if (micSeat) return [Number(micSeat), { [request ? 'request' : 'mic']: on === 'on' }]
}
