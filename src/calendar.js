import SunCalc from 'suncalc';

// Ayodhya-specific Panchang observances, not fixed Gregorian offsets.
export const festivalDates = {
  2024: ['2024-10-12', '2024-11-01'],
  2025: ['2025-10-02', '2025-10-21'],
  2026: ['2026-10-20', '2026-11-08'],
  2027: ['2027-10-09', '2027-10-29'],
  2028: ['2028-09-27', '2028-10-17'],
  2029: ['2029-10-16', '2029-11-05'],
  2030: ['2030-10-06', '2030-10-26'],
};
export const supportedYears = Object.keys(festivalDates).map(Number);
export function calendarSources(year) {
  return {
    dussehra: `https://www.drikpanchang.com/festivals/vijayadashami/vijayadashami-date-time.html?year=${year}&geoname-id=1278094`,
    diwali: `https://www.drikpanchang.com/festivals/lakshmipuja/festivals-lakshmipuja-timings.html?year=${year}&geoname-id=1278094`,
  };
}
export function festivalSchedule(year) {
  const dates = festivalDates[year];
  if (!dates) throw new RangeError('Ayodhya festival dates are available for 2024-2030 only.');
  const [dussehra, diwali] = dates;
  const times = date => SunCalc.getTimes(new Date(`${date}T12:00:00+05:30`), 26.793, 82.199);
  return { dussehra, diwali, departure: times(dussehra).sunrise.getTime(), arrival: times(diwali).sunset.getTime() };
}
export function journeyInstant(timing, progress) {
  return timing.departure + Math.max(0, Math.min(1, progress)) * (timing.arrival - timing.departure);
}
export const formatJourneyDate = value => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(value);
