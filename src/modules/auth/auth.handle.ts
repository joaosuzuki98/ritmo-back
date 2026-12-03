import { randomBytes } from "node:crypto"

const RESERVED_HANDLES = new Set([
	"admin",
	"administrator",
	"suporte",
	"support",
	"ritmo",
])

export const isReservedHandle = (handle: string) => RESERVED_HANDLES.has(handle)

export const makeHandleCandidate = (name: string, attempt: number) => {
	const normalized = name
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]/g, "")
	const base =
		normalized.length >= 3 && !isReservedHandle(normalized)
			? normalized
			: "ritmo"
	if (attempt === 0 && base !== "ritmo") return base.slice(0, 30)
	return `${base.slice(0, 21)}_${randomBytes(4).toString("hex")}`
}
