export interface CalendarEventInput {
  title: string;
  description: string;
  location: string;
  startDateIso: string; // e.g., '2026-11-26T10:00:00'
  durationMinutes?: number;
}

function formatToUtcCompact(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Builds an official Google Calendar event creation deep link.
 * Appointments must be created as Calendar Events (not Google Tasks)
 * because consultations have fixed start/end times, location, and reminders.
 */
export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const start = new Date(event.startDateIso);
  const end = new Date(start.getTime() + (event.durationMinutes || 30) * 60000);
  const dates = `${formatToUtcCompact(start)}/${formatToUtcCompact(end)}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates,
    details: event.description,
    location: event.location,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates and triggers download of a standard RFC-5545 .ics calendar file.
 * Works natively with Apple Calendar (iOS/macOS), Android Calendar, and Outlook.
 */
export function downloadIcsCalendarFile(event: CalendarEventInput, filename = 'appointment.ics') {
  const start = new Date(event.startDateIso);
  const end = new Date(start.getTime() + (event.durationMinutes || 30) * 60000);

  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MedCore HMS//Patient Care Portal//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:medcore-${Date.now()}@medcore-hms.local`,
    `DTSTAMP:${formatToUtcCompact(new Date())}`,
    `DTSTART:${formatToUtcCompact(start)}`,
    `DTEND:${formatToUtcCompact(end)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(event.description)}`,
    `LOCATION:${escapeIcs(event.location)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Upcoming Hospital Appointment Reminder',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Downloads a clean printable text/HTML summary for offline patient records or digital receipts.
 */
export function downloadRecordDocument(title: string, bodyLines: string[], filename: string) {
  const content = [
    'MEDCORE MULTI-SPECIALITY HOSPITAL — PATIENT DOCUMENT',
    '====================================================',
    `Title: ${title}`,
    `Generated: ${new Date().toLocaleString()}`,
    '----------------------------------------------------',
    ...bodyLines,
    '----------------------------------------------------',
    'Verified Hospital Electronic Record. Keep for your reference.',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
