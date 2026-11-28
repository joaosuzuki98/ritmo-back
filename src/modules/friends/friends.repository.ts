import { prisma } from "../shared/database.js"

const userSelect = {
	id: true,
	name: true,
	handle: true,
	mascotType: true,
} as const
export const friendsRepository = {
	countFriends: (userId: string) =>
		prisma.friendship.count({
			where: {
				status: "accepted",
				OR: [{ senderId: userId }, { recipientId: userId }],
			},
		}),
	create: (senderId: string, recipientId: string) => {
		const [userLow, userHigh] = [senderId, recipientId].sort()
		if (!userLow || !userHigh) throw new Error("Missing friendship user.")
		return prisma.friendship.create({
			data: { senderId, recipientId, userLow, userHigh },
		})
	},
	decide: (id: string, userId: string, decision: "accept" | "reject") =>
		decision === "accept"
			? prisma.friendship.updateMany({
					where: { id, recipientId: userId, status: "pending" },
					data: { status: "accepted" },
				})
			: prisma.friendship.deleteMany({
					where: { id, recipientId: userId, status: "pending" },
				}),
	listFriends: async (userId: string, page: number, pageSize: number) => {
		const where = {
			status: "accepted",
			OR: [{ senderId: userId }, { recipientId: userId }],
		}
		const [rows, totalItems] = await prisma.$transaction([
			prisma.friendship.findMany({
				where,
				include: {
					sender: { select: userSelect },
					recipient: { select: userSelect },
				},
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				skip: (page - 1) * pageSize,
				take: pageSize,
			}),
			prisma.friendship.count({ where }),
		])
		return {
			data: rows.map((row) =>
				row.senderId === userId ? row.recipient : row.sender,
			),
			page,
			pageSize,
			totalItems,
			totalPages: Math.ceil(totalItems / pageSize),
		}
	},
	listInvitations: async (userId: string, page: number, pageSize: number) => {
		const where = { recipientId: userId, status: "pending" }
		const [rows, totalItems] = await prisma.$transaction([
			prisma.friendship.findMany({
				where,
				select: { id: true, sender: { select: userSelect } },
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				skip: (page - 1) * pageSize,
				take: pageSize,
			}),
			prisma.friendship.count({ where }),
		])
		return {
			data: rows,
			page,
			pageSize,
			totalItems,
			totalPages: Math.ceil(totalItems / pageSize),
		}
	},
}
