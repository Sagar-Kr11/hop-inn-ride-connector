import { describe, expect, it } from "vitest";
import { emptyEventForm, eventRowFromForm, isoToIstInput, istInputToIso, type EventForm } from "./events";

const now = new Date("2026-12-22T03:00:00Z");
const form: EventForm = { ...emptyEventForm(), name: "Lake Festival", location_name: "Upper Lake", latitude: "23.25", longitude: "77.38", starts: "2026-12-25T18:30" };

describe("event entry rules", () => {
  it("reads typed times as India time", () => {
    expect(istInputToIso("2026-12-25T18:30")).toBe("2026-12-25T13:00:00.000Z");
    expect(isoToIstInput("2026-12-25T13:00:00.000Z")).toBe("2026-12-25T18:30");
  });
  it("saves a new event as a private draft by default", () => {
    const { row } = eventRowFromForm(form, null, now);
    expect(row?.status).toBe("draft"); expect(row?.last_verified_at).toBeNull(); expect(row?.city).toBe("Bhopal");
  });
  it("refuses to publish without organiser verification", () =>
    expect(eventRowFromForm({ ...form, status: "published" }, null, now).row).toBeUndefined());
  it("stamps the verification time when publishing a verified event", () =>
    expect(eventRowFromForm({ ...form, status: "published", verified: true }, null, now).row?.last_verified_at).toBe(now.toISOString()));
  it("refuses to publish a past event", () =>
    expect(eventRowFromForm({ ...form, starts: "2026-12-01T10:00", status: "published", verified: true }, null, now).row).toBeUndefined());
  it("accepts only secure ticket links with a named provider", () => {
    expect(eventRowFromForm({ ...form, ticket_url: "http://tickets.test/x", provider: "Org" }, null, now).row).toBeUndefined();
    expect(eventRowFromForm({ ...form, ticket_url: "https://tickets.test/x" }, null, now).row).toBeUndefined();
    expect(eventRowFromForm({ ...form, ticket_url: "https://tickets.test/x", provider: "Org" }, null, now).row?.ticket_url).toBe("https://tickets.test/x");
  });
  it("requires a venue position and an end after the start", () => {
    expect(eventRowFromForm({ ...form, latitude: "" }, null, now).row).toBeUndefined();
    expect(eventRowFromForm({ ...form, ends: "2026-12-25T18:00" }, null, now).row).toBeUndefined();
  });
});
