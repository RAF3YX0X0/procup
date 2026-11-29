"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { contactSchema, type ContactInput } from "@/lib/schemas";
import { site } from "@/content/site";
import { useEnquiry } from "./useEnquiry";
import { FieldError, Honeypot, Success } from "./Fields";

export function ContactForm() {
  const id = useId();
  const { state, send, reset } = useEnquiry();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { kind: "contact", name: "", email: "", subject: "", message: "", website: "" } });

  if (state.status === "sent")
    return (
      <Success
        title="Message sent"
        onReset={() => {
          resetForm();
          reset();
        }}
      >
        Thanks! We&apos;ll reply from {site.email}.
      </Success>
    );

  const f = (name: keyof ContactInput) => ({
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
          <label htmlFor={`${id}-email`} className="label">
            Email *
          </label>
          <input className="field" type="email" inputMode="email" autoComplete="email" {...f("email")} {...register("email")} />
          <FieldError id={`${id}-email-err`} msg={errors.email?.message} />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-subject`} className="label">
          Subject
        </label>
        <input className="field" {...f("subject")} {...register("subject")} />
      </div>
      <div>
        <label htmlFor={`${id}-message`} className="label">
          Message *
        </label>
        <textarea rows={6} className="field" {...f("message")} {...register("message")} />
        <FieldError id={`${id}-message-err`} msg={errors.message?.message} />
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-[#FF8A7A]">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
