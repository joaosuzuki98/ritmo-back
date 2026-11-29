import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
	user: { findUnique: vi.fn() },
	habit: { count: vi.fn() },
	todoTask: { count: vi.fn() },
	event: { count: vi.fn() },
	completionRecord: { count: vi.fn(), findMany: vi.fn() },
}))
vi.mock("../shared/database.js", () => ({ prisma: mocks }))

import { getPublicProfileStats } from "./sync.profile.repository.js"

describe("getPublicProfileStats", () => {
	beforeEach(() => vi.resetAllMocks())

	it("counts only the target user's synced data and preserves zeros", async () => {
		mocks.user.findUnique.mockResolvedValue({
			id: "other",
			name: "Ana",
			handle: "ana",
			mascotName: null,
			mascotType: null,
			totalPoints: 500,
		})
		mocks.habit.count.mockResolvedValue(10)
		mocks.todoTask.count.mockResolvedValue(0)
		mocks.event.count.mockResolvedValueOnce(2).mockResolvedValueOnce(3)
		mocks.completionRecord.count.mockResolvedValue(4)
		mocks.completionRecord.findMany.mockResolvedValue([
			{ date: 1n },
			{ date: 2n },
		])
		expect(await getPublicProfileStats("other")).toMatchObject({
			habitCount: 10,
			todoCount: 0,
			eventCount: 2,
			taskCount: 3,
			completedHabits: 4,
			completionDays: 2,
			totalPoints: 500,
		})
		expect(mocks.habit.count).toHaveBeenCalledWith({
			where: { userId: "other" },
		})
		expect(mocks.completionRecord.count).toHaveBeenCalledWith({
			where: { habit: { userId: "other" }, status: "completed" },
		})
	})

	it("returns no profile for an unknown user", async () => {
		mocks.user.findUnique.mockResolvedValue(null)
		expect(await getPublicProfileStats("missing")).toBeNull()
		expect(mocks.habit.count).not.toHaveBeenCalled()
	})
})
