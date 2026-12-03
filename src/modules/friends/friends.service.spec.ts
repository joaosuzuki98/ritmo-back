import { Prisma } from "@prisma/client"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
	findUserByHandle: vi.fn(),
	create: vi.fn(),
	decide: vi.fn(),
	listFriends: vi.fn(),
	listInvitations: vi.fn(),
}))
vi.mock("../auth/index.js", () => ({
	findUserByHandle: mocks.findUserByHandle,
}))
vi.mock("./friends.repository.js", () => ({ friendsRepository: mocks }))

import { friendsService } from "./friends.service.js"

describe("friend invitations", () => {
	beforeEach(() => vi.resetAllMocks())
	it("creates a request for the resolved recipient", async () => {
		mocks.findUserByHandle.mockResolvedValue({ id: "recipient" })
		await friendsService.send("sender", "ana")
		expect(mocks.create).toHaveBeenCalledWith("sender", "recipient")
	})
	it("rejects missing users and self invitations", async () => {
		mocks.findUserByHandle
			.mockResolvedValueOnce(null)
			.mockResolvedValueOnce({ id: "sender" })
		await expect(
			friendsService.send("sender", "missing"),
		).rejects.toMatchObject({ code: "USER_NOT_FOUND" })
		await expect(friendsService.send("sender", "self")).rejects.toMatchObject({
			code: "SELF_INVITATION",
		})
		expect(mocks.create).not.toHaveBeenCalled()
	})
	it("maps concurrent and duplicate requests to conflict", async () => {
		mocks.findUserByHandle.mockResolvedValue({ id: "recipient" })
		mocks.create.mockRejectedValue(
			new Prisma.PrismaClientKnownRequestError("duplicate", {
				code: "P2002",
				clientVersion: "test",
			}),
		)
		await expect(friendsService.send("sender", "ana")).rejects.toMatchObject({
			code: "FRIENDSHIP_EXISTS",
		})
	})
	it.each(["accept", "reject"] as const)(
		"only allows the recipient to %s a pending invite",
		async (decision) => {
			mocks.decide
				.mockResolvedValueOnce({ count: 1 })
				.mockResolvedValueOnce({ count: 0 })
			await friendsService.decide("recipient", "id", decision)
			expect(mocks.decide).toHaveBeenCalledWith("id", "recipient", decision)
			await expect(
				friendsService.decide("other", "id", decision),
			).rejects.toMatchObject({ code: "INVITATION_NOT_FOUND" })
		},
	)
})
