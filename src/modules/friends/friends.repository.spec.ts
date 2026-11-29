import { beforeEach, describe, expect, it, vi } from "vitest"

const db = vi.hoisted(() => ({
	friendship: { create: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn() },
}))
vi.mock("../shared/database.js", () => ({ prisma: db }))

import { friendsRepository } from "./friends.repository.js"

describe("friendship persistence", () => {
	beforeEach(() => vi.resetAllMocks())
	it("stores the same canonical pair in either direction", () => {
		friendsRepository.create("z", "a")
		friendsRepository.create("a", "z")
		expect(db.friendship.create).toHaveBeenNthCalledWith(1, {
			data: { senderId: "z", recipientId: "a", userLow: "a", userHigh: "z" },
		})
		expect(db.friendship.create).toHaveBeenNthCalledWith(2, {
			data: { senderId: "a", recipientId: "z", userLow: "a", userHigh: "z" },
		})
	})
	it("restricts both decisions to the pending invitation recipient", () => {
		friendsRepository.decide("id", "recipient", "accept")
		expect(db.friendship.updateMany).toHaveBeenCalledWith({
			where: { id: "id", recipientId: "recipient", status: "pending" },
			data: { status: "accepted" },
		})
		friendsRepository.decide("id", "recipient", "reject")
		expect(db.friendship.deleteMany).toHaveBeenCalledWith({
			where: { id: "id", recipientId: "recipient", status: "pending" },
		})
	})
})
