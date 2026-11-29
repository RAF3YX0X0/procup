"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { useForm, get, type FieldErrors, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mark } from "@/components/brand/Mark";
import { PressureBar } from "@/components/brand/PressureBar";
import {
  aiLevels,
  crossFieldIssues,
  expectedFee,
  fintechAreas,
  heardFromOptions,
  institutionTypes,
  languages,
  registrationSchema,
  skills,
  stepFields,
  yesNo,
  type RegistrationInput,
} from "@/lib/registration";
import { payment, site, type Competition } from "@/content/site";

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

/* ---------------- small field helpers ---------------- */
function Err({ errors, name, id }: { errors: FieldErrors; name: string; id: string }) {
  const e = get(errors, name) as { message?: string } | undefined;
  if (!e?.message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-medium text-[#FF8A7A]">
      {e.message}
    </p>
  );
}

function Text({
  label,
  name,
  reg,
  errors,
  hint,
  required,
  type = "text",
  ...rest
}: {
  label: string;
  name: string;
  reg: UseFormRegisterReturn;
  errors: FieldErrors;
  hint?: string;
  required?: boolean;
  type?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const bad = !!get(errors, name);
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 mb-2 text-sm text-[var(--w-muted)]">
          {hint}
        </p>
      )}
      <input
        id={id}
        type={type}
        className="field"
        aria-invalid={bad}
        aria-required={required}
        aria-describedby={[hint ? `${id}-hint` : "", bad ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined}
        {...rest}
        {...reg}
      />
      <Err errors={errors} name={name} id={`${id}-err`} />
    </div>
  );
}

function Choice({
  legend,
  name,
  options,
  reg,
  errors,
  multi,
  required = true,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  reg: UseFormRegisterReturn;
  errors: FieldErrors;
  multi?: boolean;
  required?: boolean;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={get(errors, name) ? `${id}-err` : undefined}>
      <legend className="label">
        {legend}
        {required && <span aria-hidden> *</span>}
        {multi && <span className="ml-2 font-body text-sm font-normal text-[var(--w-muted)]">(pick all that apply)</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="cursor-pointer">
            <input type={multi ? "checkbox" : "radio"} value={o} className="peer sr-only" {...reg} />
            <span className="inline-flex min-h-[44px] items-center border-2 border-[var(--w-rule)] bg-black/30 px-4 py-2 transition-colors peer-checked:border-[var(--w-acc)] peer-checked:bg-[var(--w-acc)] peer-checked:text-black peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--w-acc2)]">
              {o}
            </span>
          </label>
        ))}
      </div>
      <Err errors={errors} name={name} id={`${id}-err`} />
    </fieldset>
  );
}

function Check({ name, reg, errors, children }: { name: string; reg: UseFormRegisterReturn; errors: FieldErrors; children: ReactNode }) {
  const id = useId();
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--w-acc)]" aria-describedby={get(errors, name) ? `${id}-err` : undefined} {...reg} />
        <span>{children}</span>
      </label>
      <Err errors={errors} name={name} id={`${id}-err`} />
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-2 border-[var(--w-rule)] bg-black/20 p-4 sm:p-5">
      <p className="mb-4 font-press text-[9px] tracking-widest text-[var(--w-acc2)]">{title.toUpperCase()}</p>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );
}

/* ---------------- the form ---------------- */
export function RegistrationForm({ c }: { c: Competition }) {
  const steps = stepFields(c.id);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<{ s: "idle" | "sending" | "error"; error?: string }>({ s: "idle" });
  const [done, setDone] = useState<{ ref: string; expected: number } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    getValues,
    setError,
    formState: { errors },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
    defaultValues: {
      competition: c.id,
      teamName: "",
      institutionName: "",
      city: "",
      member1: { name: "", email: "", whatsapp: "", year: "", institution: "" },
      member2: { name: "", email: "", whatsapp: "", year: "", institution: "" },
      member3: { name: "", email: "", whatsapp: "", year: "", institution: "" },
      ambassadorCode: "",
      societyCode: "",
      referredBy: "",
      techStack: "",
      links: "",
      handles: "",
      pastContests: "",
      fintechAreas: [],
      skills: [],
      tid: "",
      payerName: "",
      payerMobile: "",
      paymentDate: "",
      website: "",
    },
  });

  const hasThird = watch("hasThird") === "Yes";
  const hasCode = Boolean((watch("ambassadorCode") || "").trim() || (watch("societyCode") || "").trim());
  const amount = expectedFee(c, hasCode);

  const scrollTop = () => top.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  async function next() {
    const fields = steps[step].fields;
    const ok = await trigger(fields as (keyof RegistrationInput)[], { shouldFocus: true });
    // Cross-field checks for this step (third member, one code, per-competition questions).
    const extra = crossFieldIssues(getValues()).filter((i) => fields.includes(String(i.path[0])));
    for (const i of extra) setError(i.path.join(".") as keyof RegistrationInput, { type: "custom", message: i.message });
    if (!ok || extra.length) return;
    setStep((s) => Math.min(s + 1, steps.length - 1));
    scrollTop();
  }

  async function onSubmit(d: RegistrationInput) {
    setStatus({ s: "sending" });
    try {
      const res = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; expected?: number; error?: string };
      if (!res.ok || !data.ok || !data.ref) throw new Error(data.error || "Something went wrong. Please try again.");
      setDone({ ref: data.ref, expected: data.expected ?? amount });
      setStatus({ s: "idle" });
      scrollTop();
    } catch (e) {
      setStatus({ s: "error", error: e instanceof Error ? e.message : "Something went wrong." });
    }
  }

  /** If the final check finds a problem on an earlier step, jump to that step. */
  function onInvalid(errs: FieldErrors<RegistrationInput>) {
    const keys = Object.keys(errs);
    const i = steps.findIndex((s) => s.fields.some((f) => keys.includes(f)));
    if (i >= 0 && i !== step) {
      setStep(i);
      scrollTop();
    }
  }

  return (
    <div ref={top} className="scroll-mt-24">
      {done ? renderDone() : renderForm()}
    </div>
  );

  /* ---------- success ---------- */
  function renderDone() {
    if (!done) return null;
    const v = getValues();
    const msg = [
      `ProCUP 2027 · ${c.name} registration`,
      `Ref: ${done.ref}`,
      `Team: ${v.teamName}`,
      `Transaction ID: ${v.tid}`,
      `Amount: ${pkr(v.amountPaid)}`,
      "(payment screenshot attached)",
    ].join("\n");
    return (
      <motion.div role="status" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="panel p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <Mark src={c.mark} size={56} />
          <div>
            <p className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">ACHIEVEMENT UNLOCKED · REGISTERED</p>
            <p className="mt-1 font-pixel text-3xl font-bold">{v.teamName} is in the queue!</p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="border-2 border-[var(--w-acc)] bg-black/30 p-4">
            <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">YOUR REFERENCE</p>
            <p className="mt-1 font-pixel text-4xl font-bold tracking-wider text-[var(--w-acc)]">{done.ref}</p>
          </div>
          <div className="border-2 border-[var(--w-rule)] bg-black/30 p-4">
            <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">AMOUNT DUE</p>
            <p className="mt-1 font-pixel text-4xl font-bold">{pkr(done.expected)}</p>
          </div>
        </div>
        <p className="mt-5 text-[var(--w-muted)]">
          Your registration is confirmed once we verify your payment{hasCode ? " and code" : ""}. If you haven&apos;t yet, send the payment screenshot on WhatsApp with your
          reference number.
        </p>
        <a
          href={`https://wa.me/${payment.whatsappIntl}?text=${encodeURIComponent(msg)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-5 w-full sm:w-auto"
        >
          Send screenshot on WhatsApp
        </a>
        <p className="mt-4 text-sm text-[var(--w-muted)]">
          Questions: {site.email} · WhatsApp {payment.whatsapp}
        </p>
      </motion.div>
    );
  }

  /* ---------- steps ---------- */
  function renderForm() {
  const st = steps[step];
  return (
    <form
      onSubmit={(e) => {
        // Enter on an earlier step moves forward instead of submitting.
        if (step < steps.length - 1) {
          e.preventDefault();
          void next();
          return;
        }
        void handleSubmit(onSubmit, onInvalid)(e);
      }}
      noValidate
      className="panel relative overflow-hidden"
    >
      <input type="hidden" {...register("competition")} />
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      {/* header + progress */}
      <div className="border-b-2 border-[var(--w-rule)] bg-black/30 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Mark src={c.mark} size={32} />
          <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">
            {c.name.toUpperCase()} REGISTRATION · STEP {step + 1} OF {steps.length}
          </p>
        </div>
        <ol className="mt-4 grid grid-cols-5 gap-1" aria-label="Form steps">
          {steps.map((s, i) => (
            <li key={s.title} aria-current={i === step ? "step" : undefined}>
              <span
                className="block h-2"
                style={{ background: i < step ? "var(--w-acc2)" : i === step ? "var(--w-acc)" : "var(--w-rule)" }}
                aria-hidden
              />
              <span className={`mt-1.5 block truncate text-xs ${i === step ? "font-bold text-[var(--w-text)]" : "text-[var(--w-muted)]"}`}>{s.title}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-5 p-4 sm:p-6">
        <h3 className="font-pixel text-2xl font-bold">{st.title}</h3>

        {step === 0 && (
          <>
            <Text label="Team name" name="teamName" required reg={register("teamName")} errors={errors} />
            <Choice legend="Institution type" name="institutionType" options={institutionTypes} reg={register("institutionType")} errors={errors} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Text label="Institution name" name="institutionName" required autoComplete="organization" reg={register("institutionName")} errors={errors} />
              <Text label="City" name="city" required autoComplete="address-level2" reg={register("city")} errors={errors} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <p className="text-[var(--w-muted)]">Teams of 2–3 members. Member 1 is the team lead and main contact.</p>
            {([1, 2] as const).map((n) => (
              <Group key={n} title={`Member ${n}${n === 1 ? " · team lead" : ""}`}>
                <Text label="Full name" name={`member${n}.name`} required autoComplete={n === 1 ? "name" : "off"} reg={register(`member${n}.name`)} errors={errors} />
                <Text label="Email address" name={`member${n}.email`} required type="email" inputMode="email" autoComplete={n === 1 ? "email" : "off"} reg={register(`member${n}.email`)} errors={errors} />
                <Text label="WhatsApp number" name={`member${n}.whatsapp`} required type="tel" inputMode="tel" placeholder="03xx xxxxxxx" reg={register(`member${n}.whatsapp`)} errors={errors} />
                <Text label="Current class or year" name={`member${n}.year`} required placeholder="e.g. 1st year, A2, Semester 3" reg={register(`member${n}.year`)} errors={errors} />
                {n === 2 && <Text label="Institution (leave blank if same as the team's)" name="member2.institution" reg={register("member2.institution")} errors={errors} />}
              </Group>
            ))}
            <Choice legend="Does your team have a third member?" name="hasThird" options={yesNo} reg={register("hasThird")} errors={errors} />
            {hasThird && (
              <Group title="Member 3">
                <Text label="Full name" name="member3.name" required reg={register("member3.name")} errors={errors} />
                <Text label="Email address" name="member3.email" required type="email" inputMode="email" reg={register("member3.email")} errors={errors} />
                <Text label="WhatsApp number" name="member3.whatsapp" required type="tel" inputMode="tel" placeholder="03xx xxxxxxx" reg={register("member3.whatsapp")} errors={errors} />
                <Text label="Current class or year" name="member3.year" required reg={register("member3.year")} errors={errors} />
                <Text label="Institution (leave blank if same as the team's)" name="member3.institution" reg={register("member3.institution")} errors={errors} />
              </Group>
            )}
          </>
        )}

        {step === 2 && (
          <>
            {c.id === "build-karo" && (
              <>
                <Choice legend="Team's AI/ML experience level" name="aiLevel" options={aiLevels} reg={register("aiLevel")} errors={errors} />
                <Text label="Tech stack your team is comfortable with" hint="Languages, frameworks, AI tools" name="techStack" required reg={register("techStack")} errors={errors} />
                <Text label="GitHub or portfolio links" hint="Optional" name="links" reg={register("links")} errors={errors} />
                <Choice legend="Will every member bring a laptop?" name="laptops" options={yesNo} reg={register("laptops")} errors={errors} />
              </>
            )}
            {c.id === "logic-lagao" && (
              <>
                <Choice legend="Preferred programming language" name="language" options={languages} reg={register("language")} errors={errors} />
                <Text label="Members' Codeforces, LeetCode or CodeChef handles" hint="Optional" name="handles" reg={register("handles")} errors={errors} />
                <Text label="Past contests your members have taken part in" hint="Optional, e.g. ICPC" name="pastContests" reg={register("pastContests")} errors={errors} />
              </>
            )}
            {c.id === "finovate" && (
              <>
                <Choice legend="Fintech areas your team is interested in" name="fintechAreas" multi options={fintechAreas} reg={register("fintechAreas")} errors={errors} />
                <Choice legend="Skills in your team" name="skills" multi options={skills} reg={register("skills")} errors={errors} />
                <Choice legend="Will every member bring a laptop?" name="laptops" options={yesNo} reg={register("laptops")} errors={errors} />
              </>
            )}
            <Choice legend="How did you hear about ProCUP 2027?" name="heardFrom" options={heardFromOptions} reg={register("heardFrom")} errors={errors} />
          </>
        )}

        {step === 3 && (
          <>
            <Group title="Referral (optional · 10% off)">
              <Text label="Brand ambassador code" name="ambassadorCode" autoCapitalize="characters" reg={register("ambassadorCode")} errors={errors} />
              <Text label="Society referral code" name="societyCode" autoCapitalize="characters" reg={register("societyCode")} errors={errors} />
              <div className="sm:col-span-2">
                <Text label="Referred by a society? Which society and institution?" hint="Optional" name="referredBy" reg={register("referredBy")} errors={errors} />
              </div>
            </Group>

            <div className="border-2 border-[var(--w-acc)] bg-black/30 p-4 sm:p-5">
              <p className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">HOW TO PAY</p>
              <p className="mt-2 font-pixel text-3xl font-bold">
                {pkr(amount)}
                {hasCode && <span className="ml-3 align-middle font-body text-sm font-normal text-[var(--w-muted)]">was {pkr(c.feeAmount)} · code applied</span>}
              </p>
              <ol className="mt-3 grid list-decimal gap-1 pl-5 text-[var(--w-muted)]">
                <li>
                  Send <strong className="text-[var(--w-text)]">{pkr(amount)}</strong> by {payment.method} to <strong className="text-[var(--w-text)]">{payment.number}</strong> ({payment.accountName}).
                </li>
                <li>Send the payment screenshot on WhatsApp to {payment.whatsapp} with your team name and transaction ID.</li>
                <li>Fill in the payment details below. We confirm your place after verifying the payment{hasCode ? " and code" : ""}.</li>
              </ol>
            </div>

            <Group title="Payment details">
              <Text label="Transaction ID (TID)" hint="Exactly as shown in the payment SMS or app" name="tid" required autoCapitalize="characters" reg={register("tid")} errors={errors} />
              <Text label="Amount paid (PKR)" hint={`Should be ${amount}`} name="amountPaid" required type="number" inputMode="numeric" min={1} reg={register("amountPaid")} errors={errors} />
              <Text label="Name of the account the payment was sent from" name="payerName" required reg={register("payerName")} errors={errors} />
              <Text label="Mobile number the payment was sent from" name="payerMobile" required type="tel" inputMode="tel" placeholder="03xx xxxxxxx" reg={register("payerMobile")} errors={errors} />
              <Text label="Date of payment" name="paymentDate" required type="date" reg={register("paymentDate")} errors={errors} />
            </Group>
            <Check name="screenshotSent" reg={register("screenshotSent")} errors={errors}>
              I have sent (or will send right after submitting) the payment screenshot on WhatsApp to {payment.whatsapp}. *
            </Check>
          </>
        )}

        {step === 4 && (
          <>
            <Choice legend="Is any team member under 18?" name="under18" options={yesNo} reg={register("under18")} errors={errors} />
            {watch("under18") === "Yes" && (
              <p className="border-l-4 border-[var(--w-acc2)] pl-4 text-[var(--w-muted)]">
                Members under 18 need a signed guardian consent form at check-in, and leave by 6 PM unless a guardian attends.
              </p>
            )}
            <Check name="confirm" reg={register("confirm")} errors={errors}>
              I confirm every member will bring a CNIC or B-Form and a student ID, the details above are correct, and we agree to the competition rules and to photos and
              videos being taken at the event. *
            </Check>
            <div className="border-2 border-[var(--w-rule)] bg-black/20 p-4 text-sm text-[var(--w-muted)]">
              <p>
                <strong className="text-[var(--w-text)]">{watch("teamName") || "Your team"}</strong> · {c.name} · {hasThird ? 3 : 2} members · {pkr(amount)}
              </p>
            </div>
          </>
        )}

        {status.s === "error" && (
          <p role="alert" className="text-[#FF8A7A]">
            {status.error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t-2 border-[var(--w-rule)] pt-5 sm:flex-row sm:justify-between">
          {step > 0 ? (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setStep((s) => s - 1);
                scrollTop();
              }}
            >
              ← Back
            </button>
          ) : (
            <span />
          )}
          {step < steps.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={next}>
              Next: {steps[step + 1].title} →
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={status.s === "sending"}>
              {status.s === "sending" ? "Registering…" : "Register team"}
            </button>
          )}
        </div>
        {status.s === "sending" && <PressureBar className="h-2 w-full" animate />}
      </div>
    </form>
  );
}
}
