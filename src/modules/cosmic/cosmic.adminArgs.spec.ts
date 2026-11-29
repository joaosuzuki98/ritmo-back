import { describe, expect, it } from "vitest"
import { parseAdminArgs } from "./cosmic.adminArgs.js"

describe("parseAdminArgs", () => {
	it("preserves the existing random-code syntax", () => {
		expect(parseAdminArgs(["1500"])).toEqual({
			amount: 1500,
			expiresAt: null,
			code: undefined,
		})
	})
	it("accepts a custom code with or without an expiration", () => {
		expect(parseAdminArgs(["1500", "--code", "CUPOM100"])).toEqual({
			amount: 1500,
			expiresAt: null,
			code: "CUPOM100",
		})
		expect(
			parseAdminArgs(["1500", "2027-12-31T23:59:59Z", "--code", "CUPOM100"]),
		).toEqual({
			amount: 1500,
			expiresAt: new Date("2027-12-31T23:59:59Z"),
			code: "CUPOM100",
		})
	})
	it.each([
		{ args: [] },
		{ args: ["0"] },
		{ args: ["1500", "--code"] },
		{ args: ["1500", "a", "b"] },
		{ args: ["1500", "--unknown"] },
	])("rejects malformed arguments", ({ args }) => {
		expect(() => parseAdminArgs(args)).toThrow()
	})
})
