import { DEFAULT_STYLES } from './feedbacks.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: two feedbacks had their colours as options
	(_context, { feedbacks }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		for (const feedback of feedbacks) {
			const initial = DEFAULT_STYLES[feedback.feedbackId]
			if (!initial) continue
			const { fg, bg, ...options } = feedback.options
			feedback.style = {
				...feedback.style,
				color: fg?.value ?? initial.color,
				bgcolor: bg?.value ?? initial.bgcolor,
			}
			feedback.options = options
			result.updatedFeedbacks.push(feedback)
		}
		return result
	},
]
