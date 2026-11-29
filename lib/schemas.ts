import { z } from "zod";
import { site } from "@/content/site";

export const partnershipOptions = [...site.sponsor.tiers, ...site.sponsor.tracks, ...site.sponsor.inKind] as string[];

const name = z.string().trim().min(2, "Please enter your name").max(100);
const email = z.string().trim().email("Please enter a valid email").max(200);
const phone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[+()\-\s0-9]*$/, "Use digits, spaces, + or -")
  .optional()
  .or(z.literal(""));
/** Honeypot: real people never fill this hidden field. */
const website = z.string().max(0).optional().or(z.literal(""));

export const sponsorSchema = z.object({
  kind: z.literal("sponsor"),
  name,
  company: z.string().trim().min(2, "Please enter your company").max(150),
  designation: z.string().trim().max(120).optional().or(z.literal("")),
  email,
  phone,
  interests: z.array(z.string().refine((v) => partnershipOptions.includes(v), "Unknown option")).min(1, "Pick at least one partnership type"),
  message: z.string().trim().max(3000).optional().or(z.literal("")),
  wantsDeck: z.boolean().optional(),
  website,
});

export const contactSchema = z.object({
  kind: z.literal("contact"),
  name,
  email,
  subject: z.string().trim().max(150).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(3000),
  website,
});

export const notifySchema = z.object({
  kind: z.literal("notify"),
  email,
  topic: z.enum(["gg-night", "build-karo", "logic-lagao", "finovate"]),
  website,
});

export const ambassadorLevels = ["College", "University", "Self-taught / other"] as const;

export const ambassadorSchema = z.object({
  kind: z.literal("ambassador"),
  name,
  email,
  phone: z.string().trim().min(7, "Please enter a WhatsApp number").max(30).regex(/^[+()\-\s0-9]*$/, "Use digits, spaces, + or -"),
  institution: z.string().trim().min(2, "Please enter your college or university").max(150),
  city: z.string().trim().min(2, "Please enter your city").max(80),
  level: z.enum(ambassadorLevels, { errorMap: () => ({ message: "Please choose one" }) }),
  year: z.string().trim().max(60).optional().or(z.literal("")),
  social: z.string().trim().max(150).optional().or(z.literal("")),
  why: z.string().trim().min(20, "Tell us a little more (20+ characters)").max(2000),
  website,
});

export const enquirySchema = z.discriminatedUnion("kind", [sponsorSchema, contactSchema, notifySchema, ambassadorSchema]);

export type SponsorInput = z.infer<typeof sponsorSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type NotifyInput = z.infer<typeof notifySchema>;
export type AmbassadorInput = z.infer<typeof ambassadorSchema>;
export type EnquiryInput = z.infer<typeof enquirySchema>;
