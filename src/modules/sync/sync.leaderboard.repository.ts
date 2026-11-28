import { Prisma } from "@prisma/client"
import { prisma } from "../shared/database.js"

const select = {
	id: true,
	name: true,
	handle: true,
	mascotType: true,
	totalPoints: true,
} as const

export const listLeaderboard = (
	userId: string,
	page: number,
	pageSize: number,
) =>
	prisma.$transaction(
		async (client) => {
			const current = await client.user.findUniqueOrThrow({
				where: { id: userId },
				select,
			})
			const [rows, totalItems, ahead] = await Promise.all([
				client.user.findMany({
					select,
					orderBy: [{ totalPoints: "desc" }, { id: "asc" }],
					skip: (page - 1) * pageSize,
					take: pageSize,
				}),
				client.user.count(),
				client.user.count({
					where: {
						OR: [
							{ totalPoints: { gt: current.totalPoints } },
							{ totalPoints: current.totalPoints, id: { lt: current.id } },
						],
					},
				}),
			])
			return {
				data: rows.map((row, index) => ({
					...row,
					position: (page - 1) * pageSize + index + 1,
				})),
				page,
				pageSize,
				totalItems,
				totalPages: Math.ceil(totalItems / pageSize),
				currentUser: { ...current, position: ahead + 1 },
			}
		},
		{ isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
	)
