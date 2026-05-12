// Booking adapter — Google Calendar implementation
// Architecture: swappable. When Indira moves to HIS integration, only this file changes;
// the BookingAdapter interface stays identical so Agent 4 logic doesn't change.

import { BaseConnector, DispatchResult } from "./base";
import { env } from "../config/env";

export interface AvailableSlot {
  centreId: string;
  doctorId: string;
  startTime: Date;
  endTime: Date;
}

export interface BookingRequest {
  centreCalendarId: string;
  doctorCalendarId: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  startTime: Date;
  durationMin: number;
  notes?: string;
}

export interface BookingAdapter {
  getAvailableSlots(centreCalendarId: string, fromDate: Date, toDate: Date): Promise<AvailableSlot[]>;
  bookSlot(req: BookingRequest): Promise<DispatchResult & { eventId?: string }>;
  cancelBooking(eventId: string, calendarId: string): Promise<DispatchResult>;
}

export class GoogleCalendarBookingAdapter extends BaseConnector implements BookingAdapter {
  readonly name = "google_calendar";

  async getAvailableSlots(centreCalendarId: string, fromDate: Date, toDate: Date): Promise<AvailableSlot[]> {
    this.logDispatch("getAvailableSlots", { centreCalendarId, fromDate, toDate });
    if (this.isDryRun) {
      // Generate 6 plausible slots
      const slots: AvailableSlot[] = [];
      for (let day = 1; day <= 3; day++) {
        for (const hour of [10, 15]) {
          const start = new Date();
          start.setDate(start.getDate() + day);
          start.setHours(hour, 0, 0, 0);
          const end = new Date(start);
          end.setMinutes(45);
          slots.push({ centreId: centreCalendarId, doctorId: "dryrun_doc", startTime: start, endTime: end });
        }
      }
      return slots;
    }

    // Real implementation: Google Calendar API freebusy.query
    // Requires GOOGLE_SERVICE_ACCOUNT_JSON with domain-wide delegation to the centre calendar.
    // See: https://developers.google.com/calendar/api/v3/reference/freebusy/query
    // Returns busy intervals; subtract from working hours to get free slots.
    // TODO: implement when service account creds available
    return [];
  }

  async bookSlot(req: BookingRequest) {
    this.logDispatch("bookSlot", req);
    if (this.isDryRun) {
      return { ok: true, dryRun: true, eventId: `gcal_dryrun_${Date.now()}` };
    }

    // Real implementation: events.insert on the doctor's calendar
    // POST https://www.googleapis.com/calendar/v3/calendars/{calendarId}/events
    // TODO: implement with service account auth
    return { ok: false, dryRun: false, error: "Not implemented — needs service account auth" };
  }

  async cancelBooking(eventId: string, calendarId: string) {
    this.logDispatch("cancelBooking", { eventId, calendarId });
    if (this.isDryRun) return { ok: true, dryRun: true };
    // TODO: events.delete
    return { ok: false, dryRun: false, error: "Not implemented" };
  }
}

export const bookingAdapter: BookingAdapter = new GoogleCalendarBookingAdapter();
