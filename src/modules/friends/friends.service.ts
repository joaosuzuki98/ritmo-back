import { Prisma } from "@prisma/client"
import { findUserByHandle } from "../auth/index.js"
import { AppError, problemTypeUri } from "../shared/errors.js"
import { getPublicProfileStats } from "../sync/index.js"
import { friendsRepository } from "./friends.repository.js"

const error = (statusCode: number, code: string, detail: string) =>
	new AppError({
		statusCode,
		code,
		type: problemTypeUri(code.toLowerCase().replaceAll("_", "-")),
		detail,
	})
export const friendsService = {
	getProfile: async (userId: string, timeZone: string) => {
		const profile = await getPublicProfileStats(userId, timeZone)
		if (!profile) throw error(404, "USER_NOT_FOUND", "Usuário não encontrado.")
		const friendCount = await friendsRepository.countFriends(userId)
		return { ...profile, friendCount }
	},
	send: async (userId: string, handle: string) => {
		const target = await findUserByHandle(handle)
		if (!target) throw error(404, "USER_NOT_FOUND", "Usuário não encontrado.")
		if (target.id === userId)
			throw error(
				422,
				"SELF_INVITATION",
				"Você não pode enviar convite para si mesmo.",
			)
		try {
			await friendsRepository.create(userId, target.id)
		} catch (cause) {
			if (
				cause instanceof Prisma.PrismaClientKnownRequestError &&
				cause.code === "P2002"
			)
				throw error(
					409,
					"FRIENDSHIP_EXISTS",
					"Já existe uma amizade ou convite entre vocês.",
				)
			throw cause
		}
	},
	decide: async (userId: string, id: string, decision: "accept" | "reject") => {
		const result = await friendsRepository.decide(id, userId, decision)
		if (result.count !== 1)
			throw error(404, "INVITATION_NOT_FOUND", "Convite não encontrado.")
	},
	listFriends: friendsRepository.listFriends,
	listInvitations: friendsRepository.listInvitations,
}
