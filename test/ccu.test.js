import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseSeat } from '../src/ccu.js'

test('reads the messages of the CCU', () => {
	assert.deepEqual(parseSeat('seat_state 12 active Chair Person'), [12, { state: 'active', name: 'Chair Person' }])
	assert.deepEqual(parseSeat('seat_state 3 passive'), [3, { state: 'passive', name: '' }])
	assert.deepEqual(parseSeat('mic_on 3'), [3, { mic: true }])
	assert.deepEqual(parseSeat('mic_request_off 3'), [3, { request: false }])
	assert.equal(parseSeat('command_error unknown'), undefined)
})
