export function hydraulicPumpNameplateHref(copy, query = "") {
  const message = [
    copy.message,
    `${copy.part}: ${query.replace(/[\r\n\t]+/g, " ").trim().slice(0, 160)}`,
    `${copy.city}:`,
  ].join("\n");
  return `https://wa.me/77714177925?text=${encodeURIComponent(message)}`;
}
