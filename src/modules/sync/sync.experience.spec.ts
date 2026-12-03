import { describe, expect, it, vi } from "vitest"
import { refreshExperienceAward } from "./sync.experience.js"

const makeClient = (previous: boolean | null, status: string | null) => ({
	experienceAward: {
		findUnique: vi
			.fn()
			.mockResolvedValue(previous === null ? null : { active: previous }),
		upsert: vi.fn().mockResolvedValue({}),
	},
	completionRecord: {
		findFirst: vi.fn().mockResolvedValue(status === null ? null : { status }),
	},
	user: { update: vi.fn().mockResolvedValue({}) },
	syncChange: { create: vi.fn().mockResolvedValue({}) },
})

describe("completion experience", () => {
	it("awards 10 XP and notifies the user's devices", async () => {
		const client = makeClient(null, "completed")
		await refreshExperienceAward(
			client as never,
			"user-1",
			"habit-1",
			42n,
			100n,
		)
		expect(client.user.update).toHaveBeenCalledWith({
			where: { id: "user-1" },
			data: { totalPoints: { increment: 10 }, updatedAt: 100n },
		})
		expect(client.syncChange.create).toHaveBeenCalledWith({
			data: {
				userId: "user-1",
				tableName: "users",
				recordId: "user-1",
				operation: "updated",
				changedAt: 100n,
			},
		})
	})

	it("does not award twice for the same habit and date", async () => {
		const client = makeClient(true, "completed")
		await refreshExperienceAward(
			client as never,
			"user-1",
			"habit-1",
			42n,
			100n,
		)
		expect(client.user.update).not.toHaveBeenCalled()
		expect(client.syncChange.create).not.toHaveBeenCalled()
	})

	it.each(["skipped", null])(
		"reverses XP when the latest completion is %s",
		async (status) => {
			const client = makeClient(true, status)
			await refreshExperienceAward(
				client as never,
				"user-1",
				"habit-1",
				42n,
				100n,
			)
			expect(client.user.update).toHaveBeenCalledWith({
				where: { id: "user-1" },
				data: { totalPoints: { increment: -10 }, updatedAt: 100n },
			})
		},
	)
})
