import {describe,expect,it} from "vitest";
import {isValidTextMessage,isValidWhatsAppId} from "../src/lib/validation";
describe("WhatsApp input validation",()=>{
 it("accepts 6 to 20 digit WhatsApp IDs",()=>{expect(isValidWhatsAppId("60123456789")).toBe(true);expect(isValidWhatsAppId("12345")).toBe(false);expect(isValidWhatsAppId("abc123456")).toBe(false)});
 it("rejects empty and overlong text messages",()=>{expect(isValidTextMessage("hello")).toBe(true);expect(isValidTextMessage("   ")).toBe(false);expect(isValidTextMessage("x".repeat(4097))).toBe(false)});
});