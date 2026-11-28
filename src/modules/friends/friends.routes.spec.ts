import express from "express"
import request from "supertest"
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
	send: vi.fn(),
	decide: vi.fn(),
	listFriends: vi.fn(),
	listInvitations: vi.fn(),
	getProfile: vi.fn(),
}))
vi.mock("./friends.service.js", () => ({ friendsService: mocks }))
vi.mock("../auth/index.js", () => ({
	requireAuth: (
		req: express.Request,
		res: express.Response,
		next: express.NextFunction,
	) => {
		if (!req.header("authorization")) return res.sendStatus(401)
		Object.assign(req, { auth: { userId: "me" } })
		next()
	},
}))
let app: express.Express
const id = "33114aa6-ab20-41d1-9f08-45f439ef7c53"
beforeAll(async () => {
	process.env.DATABASE_URL ??=
		"postgresql://test:test@127.0.0.1:5432/test?schema=public"
	process.env.PROBLEM_DETAILS_BASE_URL ??= "https://ritmoapp.com"
	const [{ friendsRoutes }, { errorHandler }] = await Promise.all([
		import("./friends.routes.js"),
		import("../shared/errorHandler.js"),
	])
	app = express()
	app.use(express.json())
	app.use(friendsRoutes)
	app.use(errorHandler)
})
beforeEach(() => vi.resetAllMocks())
describe("friends routes", () => {
	it("returns paginated accepted friends for the requested profile", async () => {
		expect(
			(await request(app).get("/api/v1/friends/profiles/other/friends")).status,
		).toBe(401)
		mocks.listFriends.mockResolvedValue({
			data: [],
			page: 2,
			pageSize: 5,
			totalItems: 0,
			totalPages: 0,
		})
		const response = await request(app)
			.get("/api/v1/friends/profiles/other/friends?page=2&pageSize=5")
			.set("Authorization", "Bearer token")
		expect(response.status).toBe(200)
		expect(mocks.listFriends).toHaveBeenCalledWith("other", 2, 5)
		expect(
			(
				await request(app)
					.get("/api/v1/friends/profiles/other/friends?pageSize=101")
					.set("Authorization", "Bearer token")
			).status,
		).toBe(422)
	})
	it("requires authentication and returns only the requested public summary", async () => {
		expect(
			(await request(app).get("/api/v1/friends/profiles/other")).status,
		).toBe(401)
		mocks.getProfile.mockResolvedValue({ id: "other", habitCount: 10 })
		const response = await request(app)
			.get("/api/v1/friends/profiles/other")
			.set("Authorization", "Bearer token")
		expect(response.status).toBe(200)
		expect(response.body).toEqual({ id: "other", habitCount: 10 })
		expect(mocks.getProfile).toHaveBeenCalledWith("other", "UTC")
	})
	it("requires authentication", async () => {
		expect(
			(
				await request(app)
					.post("/api/v1/friend-invitations")
					.send({ handle: "ana" })
			).status,
		).toBe(401)
		expect(mocks.send).not.toHaveBeenCalled()
	})
	it("sends normalized handles using the authenticated user", async () => {
		const response = await request(app)
			.post("/api/v1/friend-invitations")
			.set("Authorization", "Bearer token")
			.send({ handle: " Ana " })
		expect(response.status).toBe(201)
		expect(mocks.send).toHaveBeenCalledWith("me", "ana")
	})
	it.each(["accept", "reject"])(
		"validates and applies the %s decision as the authenticated recipient",
		async (decision) => {
			const response = await request(app)
				.patch(`/api/v1/friend-invitations/${id}`)
				.set("Authorization", "Bearer token")
				.send({ decision, userId: "other" })
			expect(response.status).toBe(204)
			expect(mocks.decide).toHaveBeenCalledWith("me", id, decision)
		},
	)
	it("rejects invalid IDs and decisions", async () => {
		expect(
			(
				await request(app)
					.patch("/api/v1/friend-invitations/invalid")
					.set("Authorization", "Bearer token")
					.send({ decision: "accept" })
			).status,
		).toBe(422)
		expect(
			(
				await request(app)
					.patch(`/api/v1/friend-invitations/${id}`)
					.set("Authorization", "Bearer token")
					.send({ decision: "other" })
			).status,
		).toBe(422)
		expect(mocks.decide).not.toHaveBeenCalled()
	})
})
