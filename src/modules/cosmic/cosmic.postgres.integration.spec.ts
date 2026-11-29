import { randomUUID } from "node:crypto"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

const testUrl = process.env.COSMIC_TEST_DATABASE_URL
const runIntegration = testUrl ? describe : describe.skip

runIntegration("cosmic redemption concurrency on PostgreSQL", () => {
	let prisma: typeof import("../shared/database.js").prisma
	let redeem: typeof import("./cosmic.repository.js").cosmicRepository.redeem
	let purchaseMascot: typeof import("./cosmic.repository.js").cosmicRepository.purchaseMascot
	let assertMascotOwned: typeof import("./ownership/index.js").assertMascotOwned

	beforeAll(async () => {
		if (!testUrl || new URL(testUrl).pathname !== "/cosmic_test") {
			throw new Error(
				"COSMIC_TEST_DATABASE_URL must point to a dedicated cosmic_test database",
			)
		}
		process.env.DATABASE_URL = testUrl
		process.env.PROBLEM_DETAILS_BASE_URL = "https://example.com"
		;({ prisma } = await import("../shared/database.js"))
		;({ redeem } = (await import("./cosmic.repository.js")).cosmicRepository)
		;({ purchaseMascot } = (
			await import("./cosmic.repository.js")
		).cosmicRepository)
		;({ assertMascotOwned } = await import("./ownership/index.js"))
	})
	afterAll(async () => {
		await prisma?.$disconnect()
	})

	it("credits one user only once across concurrent retries", async () => {
		const userId = randomUUID()
		const hash = randomUUID()
		const key = randomUUID()
		await prisma.user.create({
			data: {
				id: userId,
				name: "Test",
				handle: `u${userId.replaceAll("-", "").slice(0, 24)}`,
				email: `${userId}@example.com`,
			},
		})
		const code = await prisma.redeemCode.create({
			data: { codeHash: hash, amount: 100, maxUses: 100 },
		})
		const results = await Promise.all(
			Array.from({ length: 8 }, () => redeem(userId, hash, key)),
		)
		expect(new Set(results.map((result) => result.transactionId)).size).toBe(1)
		expect(await prisma.cosmicTransaction.count({ where: { userId } })).toBe(1)
		expect(
			(await prisma.cosmicWallet.findUniqueOrThrow({ where: { userId } }))
				.balance,
		).toBe(100)
		expect(
			(await prisma.user.findUniqueOrThrow({ where: { id: userId } }))
				.cosmicDust,
		).toBe(100)
		expect(
			(await prisma.redeemCode.findUniqueOrThrow({ where: { id: code.id } }))
				.usedCount,
		).toBe(1)
		expect(
			await prisma.syncChange.count({ where: { userId, tableName: "users" } }),
		).toBe(1)
	})

	it("grants the last use to only one of several concurrent users", async () => {
		const hash = randomUUID()
		const ids = Array.from({ length: 8 }, () => randomUUID())
		await prisma.user.createMany({
			data: ids.map((id) => ({
				id,
				name: "Test",
				handle: `u${id.replaceAll("-", "").slice(0, 24)}`,
				email: `${id}@example.com`,
			})),
		})
		const code = await prisma.redeemCode.create({
			data: { codeHash: hash, amount: 250, maxUses: 100, usedCount: 99 },
		})
		const results = await Promise.allSettled(
			ids.map((id) => redeem(id, hash, randomUUID())),
		)
		expect(
			results.filter((result) => result.status === "fulfilled"),
		).toHaveLength(1)
		expect(
			(await prisma.redeemCode.findUniqueOrThrow({ where: { id: code.id } }))
				.usedCount,
		).toBe(100)
		expect(
			await prisma.codeRedemption.count({ where: { codeId: code.id } }),
		).toBe(1)
		expect(
			await prisma.cosmicTransaction.count({ where: { userId: { in: ids } } }),
		).toBe(1)
	})

	it("rejects parallel attempts with different keys from the same user", async () => {
		const userId = randomUUID()
		const hash = randomUUID()
		await prisma.user.create({
			data: {
				id: userId,
				name: "Test",
				handle: `u${userId.replaceAll("-", "").slice(0, 24)}`,
				email: `${userId}@example.com`,
			},
		})
		const code = await prisma.redeemCode.create({
			data: { codeHash: hash, amount: 100 },
		})
		const results = await Promise.allSettled(
			Array.from({ length: 8 }, () => redeem(userId, hash, randomUUID())),
		)
		expect(
			results.filter((result) => result.status === "fulfilled"),
		).toHaveLength(1)
		expect(
			await prisma.codeRedemption.count({ where: { codeId: code.id } }),
		).toBe(1)
		expect(
			(await prisma.redeemCode.findUniqueOrThrow({ where: { id: code.id } }))
				.usedCount,
		).toBe(1)
		expect(
			(await prisma.cosmicWallet.findUniqueOrThrow({ where: { userId } }))
				.balance,
		).toBe(100)
	})
	it("prevents simultaneous purchases from spending the same balance", async () => {
		const userId = randomUUID()
		const hash = randomUUID()
		await prisma.user.create({
			data: {
				id: userId,
				name: "Test",
				handle: `u${userId.replaceAll("-", "").slice(0, 24)}`,
				email: `${userId}@example.com`,
			},
		})
		await prisma.redeemCode.create({ data: { codeHash: hash, amount: 1500 } })
		await redeem(userId, hash, randomUUID())
		const results = await Promise.allSettled([
			purchaseMascot(userId, "mars", randomUUID()),
			purchaseMascot(userId, "venus", randomUUID()),
		])
		expect(
			results.filter((result) => result.status === "fulfilled"),
		).toHaveLength(1)
		expect(
			(await prisma.cosmicWallet.findUniqueOrThrow({ where: { userId } }))
				.balance,
		).toBe(0)
		expect(await prisma.ownedMascot.count({ where: { userId } })).toBe(1)
		const owned = await prisma.ownedMascot.findMany({ where: { userId } })
		const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
		expect(JSON.parse(user.ownedMascotsSnapshot)).toEqual([owned[0]?.mascot])
		expect(
			await prisma.cosmicTransaction.count({
				where: { userId, kind: "mascot_purchase" },
			}),
		).toBe(1)
	})
	it("rejects unowned mascots and accepts owned mascots", async () => {
		const userId = randomUUID()
		await prisma.user.create({
			data: {
				id: userId,
				name: "Test",
				handle: `u${userId.replaceAll("-", "").slice(0, 24)}`,
				email: `${userId}@example.com`,
			},
		})
		await expect(
			prisma.$transaction((tx) => assertMascotOwned(tx, userId, "mars")),
		).rejects.toThrow("not owned")
		await prisma.ownedMascot.create({ data: { userId, mascot: "mars" } })
		await expect(
			prisma.$transaction((tx) => assertMascotOwned(tx, userId, "mars")),
		).resolves.toBeUndefined()
	})
})
