export interface ExperienceResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  formatted: string;
  formattedShort: string;
  sinceText: string;
  isStarted: boolean;
}

/**
 * Calculates exact cybersecurity experience from a start date (e.g., 2026-03-02)
 * to the given target date (defaults to current date).
 * Uses calendar arithmetic to properly handle leap years, month lengths, and anniversary boundaries.
 * Never formats duration as "0 Years" when actual elapsed time is shorter than 1 year.
 */
export function calculateCybersecurityExperience(
  startDateStr: string = '2026-03-02',
  targetDate: Date = new Date()
): ExperienceResult {
  const start = new Date(startDateStr);
  start.setHours(0, 0, 0, 0);

  const now = new Date(targetDate);

  if (now.getTime() < start.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      formatted: '0 Days',
      formattedShort: '0 Days',
      sinceText: 'Since March 2, 2026',
      isStarted: false
    };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const diffMs = now.getTime() - start.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Build clean human-readable text without showing "0 Years" when < 1 year
  const parts: string[] = [];
  if (years > 0) {
    parts.push(`${years} ${years === 1 ? 'Year' : 'Years'}`);
  }
  if (months > 0 || years > 0) {
    parts.push(`${months} ${months === 1 ? 'Month' : 'Months'}`);
  }
  parts.push(`${days} ${days === 1 ? 'Day' : 'Days'}`);

  const formatted = parts.join(' ');

  const activeParts: string[] = [];
  if (years > 0) activeParts.push(`${years} ${years === 1 ? 'Yr' : 'Yrs'}`);
  if (months > 0) activeParts.push(`${months} ${months === 1 ? 'Mo' : 'Mos'}`);
  if (days > 0 || (years === 0 && months === 0)) {
    activeParts.push(`${days} ${days === 1 ? 'Day' : 'Days'}`);
  }
  const formattedShort = activeParts.join(' ');

  return {
    years,
    months,
    days,
    totalDays,
    formatted,
    formattedShort,
    sinceText: 'Since March 2, 2026',
    isStarted: true
  };
}
