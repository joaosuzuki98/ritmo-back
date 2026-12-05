import { parseArgs } from "node:util"

export const parseAdminArgs = (args: string[]) => {
	const { values, positionals } = parseArgs({
		args,
		allowPositionals: true,
		strict: true,
		options: { code: { type: "string" } },
	})
	const [amountArg, expiresArg] = positionals
	if (!amountArg || positionals.length > 2 || !/^[1-9]\d*$/.test(amountArg))
		throw new Error(
			"Usage: cosmic.admin <amount> [expiration ISO 8601] [--code CODE]",
		)
	return {
		amount: Number(amountArg),
		expiresAt: expiresArg ? new Date(expiresArg) : null,
		code: values.code,
	}
}
