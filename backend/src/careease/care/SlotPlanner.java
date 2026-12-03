package careease.care;

import careease.model.Appointment;
import careease.store.AppointmentBook;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Works out which half-hour slots a clinic can still offer over the next 3 opening days.
 * Rules: closed on Sundays (and Saturdays unless it opens then, 08:00-12:00 only); at least 1 hour from now;
 * a slot already booked at that clinic is not offered again.
 */
public final class SlotPlanner {
    public static final int DAYS = 3;
    public static final int MINUTES = 30;
    public static final int MIN_LEAD_MINUTES = 60;

    private SlotPlanner() {
    }

    /** Fills out with free slots in time order and returns how many there are. */
    public static int freeSlots(Clinic c, LocalDateTime now, AppointmentBook booked, LocalDateTime[] out) {
        int n = 0;
        int openDays = 0;
        LocalDate day = now.toLocalDate();
        for (int guard = 0; guard < 14 && openDays < DAYS; guard++, day = day.plusDays(1)) {
            int close = closingHour(c, day);
            if (close < 0) {
                continue;
            }
            boolean any = false;
            for (LocalDateTime t = day.atTime(c.getOpenHour(), 0); t.getHour() < close; t = t.plusMinutes(MINUTES)) {
                if (t.isBefore(now.plusMinutes(MIN_LEAD_MINUTES)) || isBooked(c, t, booked)) {
                    continue;
                }
                if (n < out.length) {
                    out[n++] = t;
                    any = true;
                }
            }
            if (any) {
                openDays++;
            }
        }
        return n;
    }

    /** -1 when closed that day. */
    private static int closingHour(Clinic c, LocalDate day) {
        if (day.getDayOfWeek() == DayOfWeek.SUNDAY) {
            return -1;
        }
        if (day.getDayOfWeek() == DayOfWeek.SATURDAY) {
            return c.isOpenSaturday() ? Math.min(12, c.getCloseHour()) : -1;
        }
        return c.getCloseHour();
    }

    private static boolean isBooked(Clinic c, LocalDateTime t, AppointmentBook booked) {
        for (int i = 0; i < booked.size(); i++) {
            Appointment a = booked.get(i);
            if (a.getClinicId() == c.getId() && a.getWhen().equals(t)) {
                return true;
            }
        }
        return false;
    }
}
