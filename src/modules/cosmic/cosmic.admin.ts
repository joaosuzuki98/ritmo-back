import { prisma } from "../shared/database.js"
import { parseAdminArgs } from "./cosmic.adminArgs.js"
import { cosmicService } from "./cosmic.service.js"

const main = async () => {
	const { amount, expiresAt, code } = parseAdminArgs(process.argv.slice(2))
	const created = await cosmicService.createCode(amount, expiresAt, code)
	console.log(JSON.stringify(created))
}

try {
	await main()
} catch (error) {
	if (
		error instanceof Prisma.PrismaClientKnownRequestError &&
		error.code === "P2002"
	)
		console.error("This code already exists.")
	else
		console.error(
			error instanceof Error ? error.message : "Could not create code.",
		)
	process.exitCode = 1
} finally {
	await prisma.$disconnect()
}

import { Prisma } from "@prisma/client"
