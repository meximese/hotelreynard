export const eventTypes = [
  { title: "Public", value: "public" },
  { title: "Dinner", value: "dinner" },
  { title: "Music", value: "music" },
  { title: "Class", value: "class" },
];

export const eventAvailability = [
  { title: "Available", value: "scheduled" },
  { title: "Sold out", value: "soldOut" },
  { title: "Cancelled", value: "cancelled" },
];

export function eventLabel(type?: string, status?: string) {
  const category =
    eventTypes.find(({ value }) => value === type)?.title || "Event";
  const notice = eventAvailability.find(
    ({ value }) => value === status && value !== "scheduled",
  );
  return notice ? `${category} · ${notice.title}` : category;
}

const eventDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  dateStyle: "long",
});

const eventDateTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  dateStyle: "long",
  timeStyle: "short",
});

export function formatEventDate(
  start?: string,
  end?: string,
  display: "date" | "dateTime" = "date",
) {
  if (!start) return;
  const from = Date.parse(start);
  if (!Number.isFinite(from)) return;
  const to = end ? Date.parse(end) : undefined;
  const formatter = display === "dateTime" ? eventDateTime : eventDate;
  return to !== undefined && to > from
    ? formatter.formatRange(from, to)
    : formatter.format(from);
}
