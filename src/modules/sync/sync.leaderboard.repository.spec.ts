import { describe, expect, it, vi } from "vitest"

const { client } = vi.hoisted(() => ({
	client: {
		user: {
			findUniqueOrThrow: vi.fn(),
			findMany: vi.fn(),
			count: vi.fn(),
		},
	},
}))
vi.mock("../shared/database.js", () => ({
	prisma: {
		$transaction: (callback: (client: unknown) => unknown) => callback(client),
	},
}))

import { listLeaderboard } from "./sync.leaderboard.repository.js"

describe("leaderboard", () => {
	it("paginates and includes the current user's global position", async () => {
		const current = {
			id: "z",
			name: "Z",
			handle: "zzz",
			mascotType: null,
			totalPoints: 10,
		}
		client.user.findUniqueOrThrow.mockResolvedValue(current)
		client.user.findMany.mockResolvedValue([{ ...current, id: "a" }])
		client.user.count.mockResolvedValueOnce(25).mockResolvedValueOnce(24)
		const result = await listLeaderboard("z", 2, 20)
		expect(result).toMatchObject({
			data: [{ id: "a", position: 21 }],
			page: 2,
			totalItems: 25,
			totalPages: 2,
			currentUser: { id: "z", position: 25 },
		})
		expect(client.user.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				orderBy: [{ totalPoints: "desc" }, { id: "asc" }],
				skip: 20,
				take: 20,
			}),
		)
		expect(client.user.count).toHaveBeenCalledWith({
			where: {
				OR: [{ totalPoints: { gt: 10 } }, { totalPoints: 10, id: { lt: "z" } }],
			},
		})
	})
})
