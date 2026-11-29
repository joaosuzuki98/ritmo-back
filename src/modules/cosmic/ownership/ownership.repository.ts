import type { Prisma } from "@prisma/client"
import { AppError, problemTypeUri } from "../../shared/errors.js"

export const assertMascotOwned = async (
	client: Prisma.TransactionClient,
	userId: string,
	mascot: unknown,
) => {
	if (mascot === null || mascot === "moon") return
	if (typeof mascot !== "string" || !["mars", "venus", "sun"].includes(mascot))
		throw new AppError({
			statusCode: 422,
			type: problemTypeUri("invalid-mascot"),
			code: "INVALID_MASCOT",
			detail: "Invalid mascot.",
		})
	const owned = await client.ownedMascot.findUnique({
		where: { userId_mascot: { userId, mascot } },
	})
	if (!owned)
		throw new AppError({
			statusCode: 403,
			type: problemTypeUri("mascot-not-owned"),
			code: "MASCOT_NOT_OWNED",
			detail: "Mascot is not owned.",
		})
}
