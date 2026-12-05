import { describe, expect, it } from "vitest"
import { calculateProfileDayStreak } from "./sync.profile.streak.js"

describe("calculateProfileDayStreak", () => {
	it("deduplicates dates and counts consecutive local days across daylight saving", () => {
		const dates = [
			BigInt(Date.parse("2026-03-09T04:00:00Z")),
			BigInt(Date.parse("2026-03-08T05:00:00Z")),
			BigInt(Date.parse("2026-03-08T12:00:00Z")),
		]
		expect(
			calculateProfileDayStreak(
				dates,
				"America/New_York",
				Date.parse("2026-03-10T16:00:00Z"),
			),
		).toBe(2)
		expect(
			calculateProfileDayStreak(
				dates,
				"America/New_York",
				Date.parse("2026-03-11T16:00:00Z"),
			),
		).toBe(0)
	})
})
