import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEnquiry } from "./enquiry.ts";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ name: "Asha", email: "asha@example.com", service: "", message: "Hello", ...fields }))
    data.set(key, value);
  return data;
};

test("accepts a valid enquiry and trims it", () => {
  const { values, errors } = parseEnquiry(form({ name: "  Asha ", service: "digitization" }));
  assert.equal(errors, null);
  assert.equal(values.name, "Asha");
});

test("reports each invalid field", () => {
  const { errors } = parseEnquiry(form({ name: " ", email: "nope", service: "made-up", message: "" }));
  assert.deepEqual(Object.keys(errors ?? {}).sort(), ["email", "message", "name", "service"]);
});

test("keeps the optional details and rejects bad ones", () => {
  const good = parseEnquiry(form({ company: " Acme ", phone: "+91 98765-43210", timing: "As soon as possible", nda: "on" }));
  assert.equal(good.errors, null);
  assert.deepEqual([good.values.company, good.values.nda], ["Acme", true]);
  assert.equal(parseEnquiry(form({})).values.nda, false);
  assert.deepEqual(Object.keys(parseEnquiry(form({ phone: "call me", timing: "yesterday" })).errors ?? {}).sort(), ["phone", "timing"]);
});

test("enforces length limits and survives missing fields", () => {
  assert.ok(parseEnquiry(form({ message: "x".repeat(5001) })).errors?.message);
  assert.ok(parseEnquiry(new FormData()).errors?.name);
});
