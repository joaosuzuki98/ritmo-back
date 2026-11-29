import { describe, expect, it } from "vitest"
import { isReservedHandle, makeHandleCandidate } from "./auth.handle.js"
import { handleRequestSchema } from "./auth.schemas.js"

describe("handle rules", () => {
	it("normalizes names and limits generated handles", () => {
		expect(makeHandleCandidate("João da Silva", 0)).toBe("joaodasilva")
		expect(makeHandleCandidate("A".repeat(100), 0)).toHaveLength(30)
		expect(makeHandleCandidate("李", 0)).toMatch(/^ritmo_[a-f0-9]{8}$/)
		expect(makeHandleCandidate("Admin", 0)).toMatch(/^ritmo_[a-f0-9]{8}$/)
		expect(makeHandleCandidate("João", 1)).toMatch(/^joao_[a-f0-9]{8}$/)
	})
	it("validates and normalizes requested handles", () => {
		expect(
			handleRequestSchema.parse({ handle: "  Joao.Silva_1 " }).handle,
		).toBe("joao.silva_1")
		for (const handle of ["ab", "@joao", "joão", "a".repeat(31)]) {
			expect(handleRequestSchema.safeParse({ handle }).success).toBe(false)
		}
		expect(isReservedHandle("admin")).toBe(true)
	})
})
