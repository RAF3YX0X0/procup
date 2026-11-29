"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { sponsorSchema, type SponsorInput } from "@/lib/schemas";
import { site } from "@/content/site";
import { useEnquiry } from "./useEnquiry";
import { FieldError, Honeypot, Success } from "./Fields";

const groups = [
  { title: "Tiers", items: site.sponsor.tiers },
  { title: "Tracks & packages", items: site.sponsor.tracks },
  { title: "In-kind", items: site.sponsor.inKind },
];

export function SponsorForm() {
  const id = useId();
  const { state, send, reset } = useEnquiry();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<SponsorInput>({
    resolver: zodResolver(sponsorSchema),
    defaultValues: { kind: "sponsor", name: "", company: "", designation: "", email: "", phone: "", interests: [], message: "", wantsDeck: true, website: "" },
  });

  if (state.status === "sent")
    return (
      <Success
        title="Enquiry sent"
        onReset={() => {
          resetForm();
          reset();
        }}
      >
        Thank you. Our partnerships team will reply from {site.email} shortly.
      </Success>
    );

  const f = (name: keyof SponsorInput) => ({
    id: `${id}-${name}`,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${id}-${name}-err` : undefined,
  });

  return (
    <form onSubmit={handleSubmit((d) => send(d))} noValidate className="relative grid gap-5">
      <Honeypot register={() => register("website")} />
      <input type="hidden" {...register("kind")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="label">
            Name *
          </label>
          <input className="field" autoComplete="name" {...f("name")} {...register("name")} />
          <FieldError id={`${id}-name-err`} msg={errors.name?.message} />
        </div>
        <div>
          <label htmlFor={`${id}-company`} className="label">
            Company *
          </label>
          <input className="field" autoComplete="organization" {...f("company")} {...register("company")} />
          <FieldError id={`${id}-company-err`} msg={errors.company?.message} />
        </div>
        <div>
          <label htmlFor={`${id}-designation`} className="label">
            Designation
          </label>
          <input className="field" autoComplete="organization-title" {...f("designation")} {...register("designation")} />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="label">
            Email *
          </label>
          <input className="field" type="email" inputMode="email" autoComplete="email" {...f("email")} {...register("email")} />
          <FieldError id={`${id}-email-err`} msg={errors.email?.message} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-phone`} className="label">
            Phone
          </label>
          <input className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+92 …" {...f("phone")} {...register("phone")} />
          <FieldError id={`${id}-phone-err`} msg={errors.phone?.message} />
        </div>
      </div>

      <fieldset aria-describedby={errors.interests ? `${id}-interests-err` : undefined}>
        <legend className="label">Partnership interest * (pick any)</legend>
        {groups.map((g) => (
          <div key={g.title} className="mt-3">
            <p className="mb-2 font-press text-[9px] tracking-widest text-[var(--w-muted)]">{g.title.toUpperCase()}</p>
            <div className="flex flex-wrap gap-2">
              {g.items.map((it) => (
                <label key={it} className="opt cursor-pointer">
                  <input type="checkbox" value={it} className="peer sr-only" {...register("interests")} />
                  <span className="inline-flex min-h-[40px] items-center border-2 border-[var(--w-rule)] bg-black/30 px-3 py-1.5 text-sm transition-colors peer-checked:border-[var(--w-acc)] peer-checked:bg-[var(--w-acc)] peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--w-acc2)]">
                    {it}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
        <FieldError id={`${id}-interests-err`} msg={errors.interests?.message} />
      </fieldset>

      <div>
        <label htmlFor={`${id}-message`} className="label">
          Message
        </label>
        <textarea rows={5} className="field" placeholder="Tell us what you'd like to do at ProCUP 2027" {...f("message")} {...register("message")} />
      </div>

      <label className="flex cursor-pointer items-center gap-3">
        <input type="checkbox" className="h-5 w-5 accent-[var(--w-acc)]" {...register("wantsDeck")} />
        Request the sponsorship deck
      </label>

      {state.status === "error" && (
        <p role="alert" className="text-[#FF8A7A]">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
