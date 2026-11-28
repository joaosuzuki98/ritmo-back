import { beforeEach, describe, expect, it, vi } from "vitest"

const repository = vi.hoisted(() => ({
	transaction: vi.fn(),
	lockSyncState: vi.fn(),
	updateSyncTimestamp: vi.fn(),
	findAllForUser: vi.fn(),
	findChangesSince: vi.fn(),
	findUserForMigration: vi.fn(),
}))

vi.mock("./sync.repository.js", () => ({ syncRepository: repository }))

import { syncService } from "./sync.service.js"

describe("sync mascot migration", () => {
	beforeEach(() => {
		vi.resetAllMocks()
		repository.transaction.mockImplementation(async (callback) => callback({}))
		repository.lockSyncState.mockResolvedValue(100n)
	})

	it("returns the current user when the mascot column is migrated", async () => {
		const user = { id: "user-1", mascot_type: "mars" }
		repository.findChangesSince.mockResolvedValue({
			users: { created: [], updated: [], deleted: [] },
		})
		repository.findUserForMigration.mockResolvedValue(user)

		const result = await syncService.pullChanges("user-1", 50, true)

		expect(result.changes.users?.updated).toEqual([user])
		expect(repository.findUserForMigration).toHaveBeenCalledWith({}, "user-1")
	})

	it("does not duplicate a user already included in the changes", async () => {
		const user = { id: "user-1", mascot_type: "sun" }
		repository.findChangesSince.mockResolvedValue({
			users: { created: [], updated: [user], deleted: [] },
		})

		const result = await syncService.pullChanges("user-1", 50, true)

		expect(result.changes.users?.updated).toEqual([user])
		expect(repository.findUserForMigration).not.toHaveBeenCalled()
	})

	it("refreshes the user when a client migrates its handle column", async () => {
		const user = { id: "user-1", handle: "ritmo_1" }
		repository.findChangesSince.mockResolvedValue({
			users: { created: [], updated: [], deleted: [] },
		})
		repository.findUserForMigration.mockResolvedValue(user)
		const result = await syncService.pullChanges("user-1", 50, false, true)
		expect(result.changes.users?.updated).toEqual([user])
	})

	it("refreshes server XP when requested by the client", async () => {
		const user = { id: "user-1", total_points: 20 }
		repository.findChangesSince.mockResolvedValue({
			users: { created: [], updated: [], deleted: [] },
		})
		repository.findUserForMigration.mockResolvedValue(user)
		const result = await syncService.pullChanges(
			"user-1",
			50,
			false,
			false,
			true,
		)
		expect(result.changes.users?.updated).toEqual([user])
	})
})
