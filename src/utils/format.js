// Dates are stored as YYYY-MM-DD (UTC midnight). Formatting in UTC keeps the
// prerendered HTML and the hydrated page identical whatever the reader's zone.
const short = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const long = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function formatDate(date, style = "short") {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return (style === "long" ? long : short).format(d);
}
