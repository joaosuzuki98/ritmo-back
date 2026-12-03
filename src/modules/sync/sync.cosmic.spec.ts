import type { Prisma } from "@prisma/client"
import { describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
	lockSyncState: vi.fn(),
	updateSyncTimestamp: vi.fn(),
}))
vi.mock("./sync.repository.js", () => ({ syncRepository: mocks }))

import { lockCosmicSync, publishCosmicBalance } from "./sync.cosmic.js"

describe("cosmic balance sync", () => {
	it("locks the cursor and publishes a user change using the next cursor", async () => {
		const client = {
			user: { update: vi.fn() },
			syncChange: { create: vi.fn() },
		} as unknown as Prisma.TransactionClient
		mocks.lockSyncState.mockResolvedValue(100n)
		mocks.updateSyncTimestamp.mockResolvedValue(101n)
		expect(await lockCosmicSync(client, "user")).toBe(100n)
		await publishCosmicBalance(client, "user", 500, 100n)
		expect(client.user.update).toHaveBeenCalledWith({
			where: { id: "user" },
			data: { cosmicDust: 500, updatedAt: 101n },
		})
		expect(client.syncChange.create).toHaveBeenCalledWith({
			data: {
				userId: "user",
				tableName: "users",
				recordId: "user",
				operation: "updated",
				changedAt: 101n,
			},
		})
	})
})
