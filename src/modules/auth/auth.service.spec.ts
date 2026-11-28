import { Prisma } from "@prisma/client"
import { beforeEach, describe, expect, it, vi } from "vitest"

const repository = vi.hoisted(() => ({
	createAccount: vi.fn(),
	findCredentialByEmail: vi.fn(),
	findByHandle: vi.fn(),
	updateHandle: vi.fn(),
}))
vi.mock("./auth.repository.js", () => ({ authRepository: repository }))
vi.mock("./auth.tokens.js", () => ({
	createAccessToken: vi.fn(async () => ({ token: "access", expiresAt: 1 })),
	createRefreshToken: vi.fn(() => ({ sessionId: "session", token: "refresh" })),
	createRefreshExpiry: vi.fn(() => new Date()),
	hashRefreshToken: vi.fn(() => "hash"),
}))
vi.mock("./auth.email.js", () => ({
	isPasswordResetEmailConfigured: vi.fn(),
	sendPasswordResetCode: vi.fn(),
}))

import { authService } from "./auth.service.js"

const uniqueError = () =>
	new Prisma.PrismaClientKnownRequestError("duplicate", {
		code: "P2002",
		clientVersion: "test",
	})
const input = {
	name: "João Silva",
	mascotName: "Lua",
	email: "a@example.com",
	password: "Password1!",
}

describe("profile handles", () => {
	beforeEach(() => {
		vi.clearAllMocks()
		for (const mock of Object.values(repository)) mock.mockReset()
	})

	it("retries a handle collision during registration", async () => {
		repository.createAccount
			.mockRejectedValueOnce(uniqueError())
			.mockImplementationOnce(async (data) => ({
				...data,
				mascotType: null,
				totalPoints: 0,
				level: 1,
				createdAt: 1n,
				updatedAt: 1n,
			}))
		repository.findCredentialByEmail.mockResolvedValue(null)
		const response = await authService.register(input)
		expect(repository.createAccount).toHaveBeenCalledTimes(2)
		expect(response.user.handle).toMatch(/^joaosilva_[a-f0-9]{8}$/)
	})
	it("does not confuse duplicate email with a handle collision", async () => {
		repository.createAccount.mockRejectedValue(uniqueError())
		repository.findCredentialByEmail.mockResolvedValue({ userId: "existing" })
		await expect(authService.register(input)).rejects.toMatchObject({
			code: "EMAIL_IN_USE",
		})
		expect(repository.createAccount).toHaveBeenCalledTimes(1)
	})
	it("reports ownership, reserved names and conflicts", async () => {
		repository.findByHandle.mockResolvedValue({ id: "other" })
		await expect(authService.checkHandle("me", "joao")).resolves.toEqual({
			handle: "joao",
			available: false,
		})
		repository.findByHandle.mockResolvedValue({ id: "me" })
		await expect(authService.checkHandle("me", "joao")).resolves.toEqual({
			handle: "joao",
			available: true,
		})
		await expect(authService.updateHandle("me", "admin")).rejects.toMatchObject(
			{ code: "HANDLE_IN_USE" },
		)
		repository.updateHandle.mockRejectedValue(uniqueError())
		await expect(authService.updateHandle("me", "joao")).rejects.toMatchObject({
			code: "HANDLE_IN_USE",
		})
	})
})
