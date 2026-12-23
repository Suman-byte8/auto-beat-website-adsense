// Dates are either YYYY-MM-DD (archive posts, read as UTC midnight) or full
// ISO timestamps (Supabase posts). They are shown as the India calendar date:
// a fixed time zone keeps the prerendered HTML and the hydrated page identical
// whatever the reader's own zone, and a YYYY-MM-DD date stays the same day.
const timeZone = "Asia/Kolkata";
const short = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone });
const long = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone });

export function formatDate(date, style = "short") {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return (style === "long" ? long : short).format(d);
}
