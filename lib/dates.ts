import { payment, site } from "@/content/site";

export const registrationClosesAt = new Date(site.event.registrationClosesISO).getTime();
export const isRegistrationOpen = (now = Date.now()) => now <= registrationClosesAt;

/** Early-bird prices apply until the end of payment.earlyBirdEndsISO (PKT). */
export const earlyBirdEndsAt = new Date(payment.earlyBirdEndsISO).getTime();
export const isEarlyBird = (now = Date.now()) => now <= earlyBirdEndsAt;

export function splitCountdown(ms: number) {
  const clamp = Math.max(0, ms);
  const s = Math.floor(clamp / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: ms <= 0,
  };
}
