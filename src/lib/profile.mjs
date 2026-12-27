export const today = () => new Date().toLocaleDateString("sv-SE"); // local YYYY-MM-DD

export const textKeys = ["fullName", "email", "phone", "city", "linkedin", "portfolio", "summary", "goals", "preferredLocation", "category", "employmentType", "workplace"];
export const listKeys = ["skills", "experience", "education"];

// Turns a stored (or missing) document into complete page state.
export function toProfile(data = {}, defaults = {}) {
  return {
    ...Object.fromEntries(textKeys.map((k) => [k, data[k] ?? defaults[k] ?? ""])),
    ...Object.fromEntries(listKeys.map((k) => [k, Array.isArray(data[k]) ? data[k] : []])),
  };
}

export function dateError({ startDate, endDate, current }, now = today()) {
  if (!startDate) return "Add a start date.";
  if (startDate > now) return "Start date cannot be in the future.";
  if (current) return "";
  if (!endDate) return "Add an end date or mark it as ongoing.";
  if (endDate > now) return "End date cannot be in the future.";
  if (endDate < startDate) return "End date cannot be earlier than the start date.";
  return "";
}

export function entriesError({ experience, education }, now = today()) {
  for (const [label, list, keys] of [["Work experience", experience, ["title", "company"]], ["Education", education, ["institution", "qualification"]]]) {
    for (const [i, entry] of list.entries()) {
      const problem = keys.some((k) => !entry[k]?.trim()) ? `Add the ${keys.join(" and ")}.` : dateError(entry, now);
      if (problem) return `${label} ${i + 1}: ${problem}`;
    }
  }
  return "";
}
