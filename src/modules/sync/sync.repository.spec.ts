import { describe, expect, it, vi } from "vitest"

vi.mock("../shared/database.js", () => ({ prisma: {} }))

import { syncRepository } from "./sync.repository.js"

describe("sync user mascot", () => {
	it("persists mascot type on an owned user update", async () => {
		const client = {
			user: {
				findFirst: vi.fn().mockResolvedValue({ id: "user-1" }),
				update: vi.fn().mockResolvedValue({ id: "user-1" }),
			},
			syncChange: { create: vi.fn() },
		}

		await syncRepository.pushRecord(
			client as never,
			"user-1",
			"users",
			"updated",
			{
				id: "user-1",
				mascot_type: "venus",
				_status: "updated",
				_changed: "mascot_type",
			},
			123n,
		)

		expect(client.user.update).toHaveBeenCalledWith({
			where: { id: "user-1" },
			data: { mascotType: "venus", updatedAt: 123n },
		})
	})

	it("serializes the owner's selected mascot for migration", async () => {
		const client = {
			user: {
				findFirst: vi.fn().mockResolvedValue({
					id: "user-1",
					mascotType: "mars",
				}),
			},
		}

		await expect(
			syncRepository.findUserForMigration(client as never, "user-1"),
		).resolves.toEqual({ id: "user-1", mascot_type: "mars" })
		expect(client.user.findFirst).toHaveBeenCalledWith({
			where: { id: "user-1" },
		})
	})
})
