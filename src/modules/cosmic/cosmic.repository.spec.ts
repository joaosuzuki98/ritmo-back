import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => {
	const tx = {
		cosmicWallet: { upsert: vi.fn(), update: vi.fn() },
		cosmicTransaction: { findUnique: vi.fn(), create: vi.fn() },
		codeRedemption: { findUnique: vi.fn(), create: vi.fn() },
		redeemCode: { update: vi.fn() },
		$queryRaw: vi.fn(),
	}
	return { tx, transaction: vi.fn() }
})
vi.mock("../sync/index.js", () => ({
	lockCosmicSync: vi.fn().mockResolvedValue(100n),
	publishCosmicBalance: vi.fn().mockResolvedValue(undefined),
}))
vi.mock("../shared/database.js", () => ({
	prisma: { $transaction: mocks.transaction },
}))
vi.mock("../shared/env.js", () => ({
	env: { PROBLEM_DETAILS_BASE_URL: "https://example.com" },
}))

import { lockCosmicSync, publishCosmicBalance } from "../sync/index.js"
import { cosmicRepository } from "./cosmic.repository.js"

describe("cosmicRepository.redeem", () => {
	beforeEach(() => {
		vi.resetAllMocks()
		vi.mocked(lockCosmicSync).mockResolvedValue(100n)
		vi.mocked(publishCosmicBalance).mockResolvedValue(undefined)
		mocks.transaction.mockImplementation(async (callback) => callback(mocks.tx))
		mocks.tx.$queryRaw.mockResolvedValueOnce([]).mockResolvedValueOnce([
			{
				id: "code",
				amount: 100,
				active: true,
				max_uses: 100,
				used_count: 99,
				expires_at: null,
			},
		])
		mocks.tx.cosmicWallet.update.mockResolvedValue({ balance: 100 })
		mocks.tx.cosmicTransaction.create.mockResolvedValue({ id: "transaction" })
	})
	it("records the code use, wallet credit and transaction together", async () => {
		await expect(
			cosmicRepository.redeem("user", "hash", "key"),
		).resolves.toEqual({
			transactionId: "transaction",
			amount: 100,
			balance: 100,
		})
		expect(mocks.tx.redeemCode.update).toHaveBeenCalledWith({
			where: { id: "code" },
			data: { usedCount: { increment: 1 } },
		})
		expect(mocks.tx.codeRedemption.create).toHaveBeenCalledWith({
			data: { userId: "user", codeId: "code", transactionId: "transaction" },
		})
		expect(publishCosmicBalance).toHaveBeenCalledWith(
			mocks.tx,
			"user",
			100,
			100n,
		)
	})
	it("replays the original result for the same request", async () => {
		mocks.tx.cosmicTransaction.findUnique.mockResolvedValue({
			id: "previous",
			kind: "redeem",
			requestHash: "hash",
			amount: 100,
			balanceAfter: 200,
		})
		await expect(
			cosmicRepository.redeem("user", "hash", "key"),
		).resolves.toEqual({ transactionId: "previous", amount: 100, balance: 200 })
		expect(mocks.tx.cosmicWallet.update).not.toHaveBeenCalled()
	})
	it("rejects another redemption by the same user", async () => {
		mocks.tx.codeRedemption.findUnique.mockResolvedValue({ id: "previous" })
		await expect(
			cosmicRepository.redeem("user", "hash", "key"),
		).rejects.toThrow("already been redeemed")
		expect(mocks.tx.cosmicWallet.update).not.toHaveBeenCalled()
	})
	it("rejects exhausted codes", async () => {
		mocks.tx.$queryRaw
			.mockReset()
			.mockResolvedValueOnce([])
			.mockResolvedValueOnce([
				{
					id: "code",
					amount: 100,
					active: true,
					max_uses: 100,
					used_count: 100,
					expires_at: null,
				},
			])
		await expect(
			cosmicRepository.redeem("user", "hash", "key"),
		).rejects.toThrow("invalid or unavailable")
		expect(mocks.tx.cosmicWallet.update).not.toHaveBeenCalled()
	})
})
