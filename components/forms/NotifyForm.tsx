"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { notifySchema, type NotifyInput } from "@/lib/schemas";
import { useEnquiry } from "./useEnquiry";
import { FieldError, Honeypot, Success } from "./Fields";

export function NotifyForm({ topic, label = "Notify me", successText }: { topic: NotifyInput["topic"]; label?: string; successText?: string }) {
  const id = useId();
  const { state, send, reset } = useEnquiry();
  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<NotifyInput>({ resolver: zodResolver(notifySchema), defaultValues: { kind: "notify", topic, email: "", website: "" } });

  if (state.status === "sent")
    return (
      <Success
        title="You're on the list"
        onReset={() => {
          resetForm();
          reset();
        }}
        resetLabel="Add another email"
      >
        {successText ?? "We'll email you as soon as there's news."}
      </Success>
    );

  return (
    <form onSubmit={handleSubmit((d) => send(d))} noValidate className="relative w-full max-w-md">
      <Honeypot register={() => register("website")} />
      <input type="hidden" {...register("kind")} />
      <input type="hidden" {...register("topic")} />
      <label htmlFor={`${id}-email`} className="label">
        Your email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="field flex-1"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${id}-err` : undefined}
          {...register("email")}
        />
        <button type="submit" className="btn btn-primary" disabled={state.status === "sending"}>
          {state.status === "sending" ? "Sending…" : label}
        </button>
      </div>
      <FieldError id={`${id}-err`} msg={errors.email?.message} />
      {state.status === "error" && (
        <p role="alert" className="mt-2 text-sm text-[#FF8A7A]">
          {state.error}
        </p>
      )}
    </form>
  );
}
