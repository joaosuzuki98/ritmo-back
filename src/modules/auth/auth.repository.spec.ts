import { beforeEach, describe, expect, it, vi } from "vitest"

const client = vi.hoisted(() => ({
	syncState: { upsert: vi.fn(), update: vi.fn() },
	syncChange: { create: vi.fn() },
	user: { findUniqueOrThrow: vi.fn(), update: vi.fn() },
	$queryRaw: vi.fn(),
}))
vi.mock("../shared/database.js", () => ({
	prisma: {
		$transaction: async (callback: (transaction: typeof client) => unknown) =>
			callback(client),
	},
}))

import { authRepository } from "./auth.repository.js"

describe("handle persistence", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		client.$queryRaw.mockResolvedValue([{ timestamp: 100n }])
		client.user.findUniqueOrThrow.mockResolvedValue({ handle: "old" })
		client.user.update.mockResolvedValue({ handle: "new" })
	})

	it("records a confirmed change using the sync cursor", async () => {
		await authRepository.updateHandle("user-1", "new")
		expect(client.user.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { id: "user-1" },
				data: expect.objectContaining({ handle: "new" }),
			}),
		)
		expect(client.syncChange.create).toHaveBeenCalledWith({
			data: expect.objectContaining({
				userId: "user-1",
				tableName: "users",
				recordId: "user-1",
				operation: "updated",
			}),
		})
		const timestamp = client.syncState.update.mock.calls[0]?.[0].data.timestamp
		expect(timestamp).toBeGreaterThan(100n)
		expect(client.syncChange.create.mock.calls[0]?.[0].data.changedAt).toBe(
			timestamp,
		)
	})

	it("does not emit a sync change for an unchanged handle", async () => {
		await authRepository.updateHandle("user-1", "old")
		expect(client.user.update).not.toHaveBeenCalled()
		expect(client.syncChange.create).not.toHaveBeenCalled()
	})
})
