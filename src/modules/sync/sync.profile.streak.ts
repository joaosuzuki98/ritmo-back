import { Temporal } from "@js-temporal/polyfill"

export const calculateProfileDayStreak = (
	dates: readonly bigint[],
	timeZone: string,
	now = Date.now(),
) => {
	const keys = new Set(
		dates.map((date) =>
			Temporal.Instant.fromEpochMilliseconds(Number(date))
				.toZonedDateTimeISO(timeZone)
				.toPlainDate()
				.toString(),
		),
	)
	let cursor = Temporal.Instant.fromEpochMilliseconds(now)
		.toZonedDateTimeISO(timeZone)
		.toPlainDate()
	if (!keys.has(cursor.toString())) cursor = cursor.subtract({ days: 1 })
	let streak = 0
	while (keys.has(cursor.toString())) {
		streak += 1
		cursor = cursor.subtract({ days: 1 })
	}
	return streak
}
