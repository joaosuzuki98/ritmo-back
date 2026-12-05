import { describe, expect, it, vi } from "vitest"

vi.mock("../shared/database.js", () => ({ prisma: {} }))

import { syncRepository } from "./sync.repository.js"

describe("sync user mascot", () => {
	it("persists mascot type on an owned user update", async () => {
		const client = {
			ownedMascot: {
				findUnique: vi.fn().mockResolvedValue({ mascot: "venus" }),
			},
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

	it("rejects equipping an unowned mascot", async () => {
		const client = {
			ownedMascot: { findUnique: vi.fn().mockResolvedValue(null) },
			user: { findFirst: vi.fn(), update: vi.fn() },
			syncChange: { create: vi.fn() },
		}
		await expect(
			syncRepository.pushRecord(
				client as never,
				"user-1",
				"users",
				"updated",
				{
					id: "user-1",
					mascot_type: "mars",
				},
				123n,
			),
		).rejects.toMatchObject({ code: "MASCOT_NOT_OWNED" })
		expect(client.user.update).not.toHaveBeenCalled()
	})
})

describe("completion record experience", () => {
	it("awards on creation and reverses on deletion", async () => {
		let completion: {
			id: string
			habitId: string
			date: bigint
			status: string
		} | null = null
		let active = false
		const client = {
			habit: { findFirst: vi.fn().mockResolvedValue({ id: "habit-1" }) },
			completionRecord: {
				findFirst: vi.fn().mockImplementation(async (args) => {
					if (args.select?.status)
						return completion ? { status: completion.status } : null
					return completion
				}),
				create: vi.fn().mockImplementation(async ({ data }) => {
					completion = data
					return completion
				}),
				delete: vi.fn().mockImplementation(async () => {
					const previous = completion
					completion = null
					return previous
				}),
			},
			experienceAward: {
				findUnique: vi.fn().mockImplementation(async () => ({ active })),
				upsert: vi.fn().mockImplementation(async ({ update }) => {
					active = update.active
				}),
			},
			user: { update: vi.fn() },
			syncChange: { create: vi.fn() },
		}
		await syncRepository.pushRecord(
			client as never,
			"user-1",
			"completion_records",
			"created",
			{
				id: "completion-1",
				habit_id: "habit-1",
				date: 42,
				status: "completed",
			},
			100n,
		)
		expect(client.user.update).toHaveBeenCalledWith({
			where: { id: "user-1" },
			data: { totalPoints: { increment: 10 }, updatedAt: 100n },
		})
		await syncRepository.deleteRecord(
			client as never,
			"user-1",
			"completion_records",
			"completion-1",
			101n,
		)
		expect(client.user.update).toHaveBeenLastCalledWith({
			where: { id: "user-1" },
			data: { totalPoints: { increment: -10 }, updatedAt: 101n },
		})
	})
})
