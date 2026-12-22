"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { ambassadorLevels, ambassadorSchema, type AmbassadorInput } from "@/lib/schemas";
import { site } from "@/content/site";
import { useEnquiry } from "./useEnquiry";
import { FieldError, Honeypot, Success } from "./Fields";

export function AmbassadorForm() {
  const id = useId();
  const { state, send, reset } = useEnquiry();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<AmbassadorInput>({
    resolver: zodResolver(ambassadorSchema),
    defaultValues: { kind: "ambassador", name: "", email: "", phone: "", institution: "", city: "", year: "", social: "", why: "", website: "" },
  });

  if (state.status === "sent") {
    const code = typeof state.data?.code === "string" ? state.data.code : "";
    return (
      <Success
        title={code ? "You're an ambassador!" : "Application sent"}
        onReset={() => {
          resetForm();
          reset();
        }}
        resetLabel="Submit another application"
      >
        {code ? (
          <>
            <p>{state.data?.existed ? "You already have a code. Here it is again:" : "Your ambassador code is:"}</p>
            <p className="my-3 inline-block select-all border-2 border-[var(--w-acc)] bg-black/40 px-4 py-2 font-pixel text-3xl font-bold tracking-wider text-[var(--w-acc)]">{code}</p>
            <p>
              Share it with teams from your campus: registrations only count toward your total when the team enters your code. We&apos;ve also emailed it to you from {site.email}.
            </p>
          </>
        ) : (
          <>Thanks for stepping up! The ProCUP team will send your ambassador code from {site.email} or WhatsApp.</>
        )}
      </Success>
    );
  }

  const f = (name: keyof AmbassadorInput) => ({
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
            Full name *
          </label>
          <input className="field" autoComplete="name" {...f("name")} {...register("name")} />
          <FieldError id={`${id}-name-err`} msg={errors.name?.message} />
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="label">
            Email *
          </label>
          <input className="field" type="email" inputMode="email" autoComplete="email" {...f("email")} {...register("email")} />
          <FieldError id={`${id}-email-err`} msg={errors.email?.message} />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="label">
            WhatsApp number *
          </label>
          <input className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+92 3xx xxxxxxx" {...f("phone")} {...register("phone")} />
          <FieldError id={`${id}-phone-err`} msg={errors.phone?.message} />
        </div>
        <div>
          <label htmlFor={`${id}-city`} className="label">
            City *
          </label>
          <input className="field" autoComplete="address-level2" {...f("city")} {...register("city")} />
          <FieldError id={`${id}-city-err`} msg={errors.city?.message} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-institution`} className="label">
            College / university *
          </label>
          <input className="field" autoComplete="organization" {...f("institution")} {...register("institution")} />
          <FieldError id={`${id}-institution-err`} msg={errors.institution?.message} />
        </div>
      </div>

      <fieldset aria-describedby={errors.level ? `${id}-level-err` : undefined}>
        <legend className="label">You are a… *</legend>
        <div className="flex flex-wrap gap-2">
          {ambassadorLevels.map((l) => (
            <label key={l} className="cursor-pointer">
              <input type="radio" value={l} className="peer sr-only" {...register("level")} />
              <span className="inline-flex min-h-[44px] items-center border-2 border-[var(--w-rule)] bg-black/30 px-4 py-2 transition-colors peer-checked:border-[var(--w-acc)] peer-checked:bg-[var(--w-acc)] peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--w-acc2)]">
                {l === "College" ? "College student" : l === "University" ? "University student" : l}
              </span>
            </label>
          ))}
        </div>
        <FieldError id={`${id}-level-err`} msg={errors.level?.message} />
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-year`} className="label">
            Year / class
          </label>
          <input className="field" placeholder="e.g. 1st year, A2, Semester 3" {...f("year")} {...register("year")} />
        </div>
        <div>
          <label htmlFor={`${id}-social`} className="label">
            Instagram or LinkedIn
          </label>
          <input className="field" placeholder="@handle or profile link" {...f("social")} {...register("social")} />
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-why`} className="label">
          Why do you want to be a ProCUP ambassador? *
        </label>
        <textarea rows={5} className="field" placeholder="Your campus, your reach, the societies or groups you're part of…" {...f("why")} {...register("why")} />
        <FieldError id={`${id}-why-err`} msg={errors.why?.message} />
      </div>

      {state.status === "error" && (
        <p role="alert" className="text-[#FF8A7A]">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending…" : "Apply to be an ambassador"}
      </button>
    </form>
  );
}
