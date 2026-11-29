import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
	redeem: vi.fn(),
	createCode: vi.fn(),
	env: {
		REDEEM_CODE_SECRET: "test-secret-at-least-32-characters-long",
		PROBLEM_DETAILS_BASE_URL: "https://example.com",
	},
}))
vi.mock("../shared/env.js", () => ({ env: mocks.env }))
vi.mock("./cosmic.repository.js", () => ({
	cosmicRepository: { redeem: mocks.redeem, createCode: mocks.createCode },
}))

import { cosmicService, hashCode } from "./cosmic.service.js"

describe("cosmicService", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mocks.env.REDEEM_CODE_SECRET = "test-secret-at-least-32-characters-long"
	})
	it("normalizes and hashes codes before passing them to the repository", async () => {
		mocks.redeem.mockResolvedValue({ amount: 10, balance: 10 })
		await cosmicService.redeem("user", "  Example  ", "key")
		expect(mocks.redeem).toHaveBeenCalledWith(
			"user",
			hashCode("EXAMPLE"),
			"key",
		)
		expect(hashCode("example")).not.toContain("example")
	})
	it("fails closed when the secret is missing", () => {
		mocks.env.REDEEM_CODE_SECRET = ""
		expect(() => hashCode("code")).toThrow("Code redemption is unavailable.")
	})
	it("generates a code and stores only its keyed hash", async () => {
		mocks.createCode.mockResolvedValue({
			id: "code",
			amount: 500,
			maxUses: 100,
			expiresAt: null,
		})
		const result = await cosmicService.createCode(500, null)
		expect(result.code).toMatch(/^[A-F0-9]{32}$/)
		expect(mocks.createCode).toHaveBeenCalledWith(
			hashCode(result.code),
			500,
			null,
		)
		expect(mocks.createCode.mock.calls[0]?.[0]).not.toBe(result.code)
	})
	it("rejects invalid values and expired codes", async () => {
		await expect(cosmicService.createCode(0, null)).rejects.toThrow()
		await expect(cosmicService.createCode(10, new Date(0))).rejects.toThrow()
		expect(mocks.createCode).not.toHaveBeenCalled()
	})
	it("normalizes custom codes and stores only their hash", async () => {
		mocks.createCode.mockResolvedValue({
			id: "code",
			amount: 500,
			maxUses: 100,
			expiresAt: null,
		})
		const result = await cosmicService.createCode(500, null, " cupom100 ")
		expect(result.code).toBe("CUPOM100")
		expect(mocks.createCode).toHaveBeenCalledWith(
			hashCode("CUPOM100"),
			500,
			null,
		)
	})
	it.each(["", "AB", "BAD CODE", "A".repeat(65)])(
		"rejects invalid custom code %s",
		async (code) => {
			await expect(cosmicService.createCode(500, null, code)).rejects.toThrow()
			expect(mocks.createCode).not.toHaveBeenCalled()
		},
	)
})
