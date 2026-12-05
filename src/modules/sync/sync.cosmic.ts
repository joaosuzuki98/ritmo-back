import type { Prisma } from "@prisma/client"
import { syncRepository } from "./sync.repository.js"

export const lockCosmicSync = async (
	client: Prisma.TransactionClient,
	userId: string,
) => syncRepository.lockSyncState(client, userId)

export const publishCosmicBalance = async (
	client: Prisma.TransactionClient,
	userId: string,
	balance: number,
	previousTimestamp: bigint,
	ownedMascotsSnapshot?: string,
) => {
	const timestamp = await syncRepository.updateSyncTimestamp(
		client,
		userId,
		previousTimestamp,
	)
	await client.user.update({
		where: { id: userId },
		data: {
			cosmicDust: balance,
			updatedAt: timestamp,
			...(ownedMascotsSnapshot === undefined ? {} : { ownedMascotsSnapshot }),
		},
	})
	await client.syncChange.create({
		data: {
			userId,
			tableName: "users",
			recordId: userId,
			operation: "updated",
			changedAt: timestamp,
		},
	})
}
