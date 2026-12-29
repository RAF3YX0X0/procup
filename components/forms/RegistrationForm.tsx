"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import Image from "next/image";
import { useForm, get, type FieldErrors, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Mark } from "@/components/brand/Mark";
import { PressureBar } from "@/components/brand/PressureBar";
import {
  aiLevels,
  crossFieldIssues,
  feeFor,
  heardFromOptions,
  institutionTypes,
  languages,
  registrationSchema,
  stepFields,
  yesNo,
  type RegistrationInput,
} from "@/lib/registration";
import { isEarlyBird } from "@/lib/dates";
import { compressImage } from "@/components/forms/compressImage";
import { looksLikeAmbassadorCode, normalizeCode } from "@/lib/ambassadors";
import { payment, site, type Competition } from "@/content/site";

const MAJU_NAME = "Mohammad Ali Jinnah University";

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

/** Result of checking an ambassador code with the server. "unknown" = couldn't check (the server checks again on submit). */
type AmbCheck = { code: string; status: "checking" | "valid" | "invalid" | "unknown"; name?: string; institution?: string };
/** Society / university partner code check (same shape; name = partner). */
type SocCheck = AmbCheck;
const SOC_INVALID = "We couldn't find that society code. Check it with your society, or leave it empty.";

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

/**
 * Payment proof picker (bank screenshot or paid SFC challan): attach a file or paste an image (Ctrl+V).
 * Compresses in the browser, keeps a preview, stores a JPEG data URL.
 */
function ScreenshotField({
  value,
  onChange,
  errors,
  label = "Payment screenshot",
  hint = "A screenshot of the payment confirmation showing the transaction ID and amount.",
  noun = "screenshot",
}: {
  value: string;
  onChange: (dataUrl: string) => void;
  errors: FieldErrors;
  label?: string;
  hint?: string;
  noun?: string;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ error?: string; size?: number }>({});
  const bad = !!get(errors, "screenshot") || !!note.error;
  const handleRef = useRef<(f: File) => void>(() => {});

  // Paste an image anywhere on the page while this step is open (text pastes are left alone).
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
      if (!file) return;
      e.preventDefault();
      handleRef.current(file);
    }
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  async function pick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-picking the same file
    if (file) await handle(file);
  }

  async function handle(file: File) {
    setBusy(true);
    setNote({});
    try {
      const { dataUrl, bytes } = await compressImage(file);
      onChange(dataUrl);
      setNote({ size: bytes });
    } catch (err) {
      setNote({ error: err instanceof Error ? err.message : "Couldn't read that image." });
    } finally {
      setBusy(false);
    }
  }
  handleRef.current = (f) => void handle(f);

  return (
    <div>
      <p className="label">
        {label}
        <span aria-hidden> *</span>
      </p>
      <p id={`${id}-hint`} className="-mt-1 mb-2 text-sm text-[var(--w-muted)]">
        {hint} Attach a file, or copy the image and paste it here (Ctrl+V). We compress it before uploading.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        {value && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={`${label} preview`} className="h-28 w-auto border-2 border-[var(--w-rule)] bg-black/30 object-contain" />
        )}
        <label className={`btn ${value ? "btn-ghost" : "btn-primary"} cursor-pointer`} aria-disabled={busy}>
          <input
            id={id}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-invalid={bad}
            aria-describedby={`${id}-hint${bad ? ` ${id}-err` : ""}`}
            onChange={pick}
            disabled={busy}
          />
          {busy ? "Compressing…" : value ? `Change ${noun}` : `Attach ${noun}`}
        </label>
        {note.size && !busy && <span className="text-sm text-[var(--w-muted)]">Ready · {Math.max(1, Math.round(note.size / 1024))} KB</span>}
      </div>
      {note.error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-medium text-[#FF8A7A]">
          {note.error}
        </p>
      ) : (
        <Err errors={errors} name="screenshot" id={`${id}-err`} />
      )}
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
    setValue,
    setError,
    formState: { errors },
  } = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
    defaultValues: {
      competition: c.id,
      teamName: "",
      maju: false,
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
      tid: "",
      payerName: "",
      payerMobile: "",
      paymentDate: "",
      screenshot: "",
      website: "",
    },
  });

  const hasThird = watch("hasThird") === "Yes";
  const maju = Boolean(watch("maju"));
  const early = isEarlyBird();
  // Codes only count after early bird (during early bird the form shows an error on the code field).
  const [amb, setAmb] = useState<AmbCheck | null>(null);
  const ambCode = normalizeCode(watch("ambassadorCode"));
  const ambOk = Boolean(ambCode) && amb?.code === ambCode && (amb.status === "valid" || amb.status === "unknown");
  // Codes only take money off after early bird; an ambassador code before then still counts toward the ambassador.
  const [soc, setSoc] = useState<SocCheck | null>(null);
  const socCode = normalizeCode(watch("societyCode"));
  const socOk = Boolean(socCode) && soc?.code === socCode && (soc.status === "valid" || soc.status === "unknown");
  const hasCode = !early && (ambOk || socOk);
  const amount = feeFor(c, { maju, hasCode });
  const codeApplied = hasCode && !maju && amount < c.fees.normal;

  const scrollTop = () => top.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  /** Asks the server whether an ambassador code exists; returns the check result. */
  async function checkAmbassador(raw: string): Promise<AmbCheck | null> {
    const code = normalizeCode(raw);
    if (!code) {
      setAmb(null);
      return null;
    }
    if (amb?.code === code && amb.status !== "checking") return amb;
    if (!looksLikeAmbassadorCode(code)) {
      const r: AmbCheck = { code, status: "invalid" };
      setAmb(r);
      return r;
    }
    setAmb({ code, status: "checking" });
    let r: AmbCheck;
    try {
      const res = await fetch(`/api/ambassadors?code=${encodeURIComponent(code)}`);
      const data = (await res.json()) as { valid?: boolean | null; name?: string; institution?: string };
      r = data.valid === true ? { code, status: "valid", name: data.name, institution: data.institution } : data.valid === false ? { code, status: "invalid" } : { code, status: "unknown" };
    } catch {
      r = { code, status: "unknown" };
    }
    setAmb(r);
    if (r.status === "invalid") setError("ambassadorCode", { type: "custom", message: "We couldn't find that ambassador code. Check it with your ambassador, or leave it empty." });
    return r;
  }

  /** Asks the server whether a society / university partner code exists. */
  async function checkSociety(raw: string): Promise<SocCheck | null> {
    const code = normalizeCode(raw);
    if (!code) {
      setSoc(null);
      return null;
    }
    if (soc?.code === code && soc.status !== "checking") return soc;
    setSoc({ code, status: "checking" });
    let r: SocCheck;
    try {
      const res = await fetch(`/api/partner-codes?code=${encodeURIComponent(code)}`);
      const data = (await res.json()) as { valid?: boolean | null; partner?: string; institution?: string };
      r = data.valid === true ? { code, status: "valid", name: data.partner, institution: data.institution } : data.valid === false ? { code, status: "invalid" } : { code, status: "unknown" };
    } catch {
      r = { code, status: "unknown" };
    }
    setSoc(r);
    if (r.status === "invalid") setError("societyCode", { type: "custom", message: SOC_INVALID });
    return r;
  }

  async function next() {
    const fields = steps[step].fields;
    const ok = await trigger(fields as (keyof RegistrationInput)[], { shouldFocus: true });
    // Cross-field checks for this step (third member, one code, per-competition questions).
    const extra = crossFieldIssues(getValues()).filter((i) => fields.includes(String(i.path[0])));
    for (const i of extra) setError(i.path.join(".") as keyof RegistrationInput, { type: "custom", message: i.message });
    if (!ok || extra.length) return;
    if (fields.includes("ambassadorCode") && getValues("ambassadorCode")?.trim()) {
      const r = await checkAmbassador(getValues("ambassadorCode") || "");
      if (r?.status === "invalid") {
        setError("ambassadorCode", { type: "custom", message: "We couldn't find that ambassador code. Check it with your ambassador, or leave it empty." }, { shouldFocus: true });
        return;
      }
    }
    if (fields.includes("societyCode") && getValues("societyCode")?.trim()) {
      const r = await checkSociety(getValues("societyCode") || "");
      if (r?.status === "invalid") {
        setError("societyCode", { type: "custom", message: SOC_INVALID }, { shouldFocus: true });
        return;
      }
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
    scrollTop();
  }

  async function onSubmit(d: RegistrationInput) {
    setStatus({ s: "sending" });
    try {
      const res = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ref?: string; expected?: number; error?: string; issues?: Record<string, string[]> };
      if (!res.ok || !data.ok || !data.ref) {
        // Field problems found by the server (e.g. unknown ambassador code, used transaction ID): show them on the field.
        const fieldIssues = Object.entries(data.issues ?? {});
        for (const [k, msgs] of fieldIssues) setError(k as keyof RegistrationInput, { type: "server", message: msgs?.[0] === "Unknown code" ? data.error : msgs?.[0] });
        if (fieldIssues.length) onInvalid(Object.fromEntries(fieldIssues) as FieldErrors<RegistrationInput>);
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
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
            <p className="font-press text-[9px] tracking-widest text-[var(--w-muted)]">AMOUNT</p>
            <p className="mt-1 font-pixel text-4xl font-bold">{pkr(done.expected)}</p>
          </div>
        </div>
        <p className="mt-5 text-[var(--w-muted)]">
          We&apos;ve received your registration and {v.maju ? "paid challan" : "payment screenshot"}. A confirmation email is on its way to {v.member1.email}
          {hasThird || v.member2.email ? " (the other members are copied in)" : ""}. Keep your reference number for check-in.
        </p>
        <p className="mt-4 text-sm text-[var(--w-muted)]">Questions: {site.email}</p>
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
            <label className="flex cursor-pointer items-center gap-4 border-2 border-[var(--w-rule)] bg-black/20 p-4 transition-colors has-[:checked]:border-[var(--w-acc)]">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-[var(--w-acc)]"
                {...register("maju", {
                  onChange: (e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.checked) {
                      setValue("institutionType", "University", { shouldValidate: true });
                      setValue("institutionName", MAJU_NAME, { shouldValidate: true });
                      setValue("city", getValues("city") || "Karachi", { shouldValidate: true });
                    } else if (getValues("institutionName") === MAJU_NAME) {
                      setValue("institutionName", "");
                    }
                  },
                })}
              />
              <span className="grid h-12 w-12 shrink-0 place-items-center bg-white p-1">
                <Image src="/logos/maju-logo.png" alt="" width={44} height={44} />
              </span>
              <span>
                <span className="block font-bold">Our team is from MAJU</span>
                <span className="block text-sm text-[var(--w-muted)]">{MAJU_NAME}, Karachi</span>
              </span>
            </label>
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
            <Choice legend="How did you hear about ProCUP 2027?" name="heardFrom" options={heardFromOptions} reg={register("heardFrom")} errors={errors} />
          </>
        )}

        {step === 3 && (
          <>
            <Group title={`Referral (optional · PKR ${payment.codeDiscount} off normal prices)`}>
              <div>
                <Text
                  label="Brand ambassador code"
                  name="ambassadorCode"
                  placeholder="PC-AB-UNI-01"
                  autoCapitalize="characters"
                  reg={register("ambassadorCode", { onBlur: (e: ChangeEvent<HTMLInputElement>) => void checkAmbassador(e.target.value) })}
                  errors={errors}
                />
                {ambCode && amb?.code === ambCode && amb.status === "checking" && <p className="mt-1.5 text-sm text-[var(--w-muted)]">Checking code…</p>}
                {ambCode && amb?.code === ambCode && amb.status === "valid" && (
                  <p className="mt-1.5 text-sm text-[var(--w-acc2)]">
                    ✓ {amb.name}
                    {amb.institution ? ` · ${amb.institution}` : ""}
                    <span className="block text-[var(--w-muted)]">
                      {early ? `Counts toward their ambassador ranking. The PKR ${payment.codeDiscount} discount applies to registrations after ${payment.earlyBirdEndsLabel}.` : `PKR ${payment.codeDiscount} off applied.`}
                    </span>
                  </p>
                )}
              </div>
              <div>
                <Text
                  label="Society referral code"
                  name="societyCode"
                  placeholder="PROCUPX…"
                  autoCapitalize="characters"
                  reg={register("societyCode", { onBlur: (e: ChangeEvent<HTMLInputElement>) => void checkSociety(e.target.value) })}
                  errors={errors}
                />
                {socCode && soc?.code === socCode && soc.status === "checking" && <p className="mt-1.5 text-sm text-[var(--w-muted)]">Checking code…</p>}
                {socCode && soc?.code === socCode && soc.status === "valid" && (
                  <p className="mt-1.5 text-sm text-[var(--w-acc2)]">
                    ✓ {soc.name}
                    {soc.institution && soc.institution !== soc.name ? ` · ${soc.institution}` : ""}
                    <span className="block text-[var(--w-muted)]">{maju ? "MAJU teams already pay the early-bird price." : `PKR ${payment.codeDiscount} off applied.`}</span>
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <Text label="Referred by a society? Which society and institution?" hint="Optional" name="referredBy" reg={register("referredBy")} errors={errors} />
              </div>
            </Group>

            <div className="border-2 border-[var(--w-acc)] bg-black/30 p-4 sm:p-5">
              <p className="font-press text-[9px] tracking-widest text-[var(--w-acc2)]">HOW TO PAY</p>
              <p className="mt-2 font-pixel text-3xl font-bold">
                {pkr(amount)}
                {codeApplied && <span className="ml-3 align-middle font-body text-sm font-normal text-[var(--w-muted)]">was {pkr(c.fees.normal)} · code applied</span>}
                {early && !maju && (
                  <span className="ml-3 align-middle font-body text-sm font-normal text-[var(--w-muted)]">early-bird price until {payment.earlyBirdEndsLabel}</span>
                )}
              </p>
              {maju ? (
                <ol className="mt-3 grid list-decimal gap-1 pl-5 text-[var(--w-muted)]">
                  <li>
                    Go to the <strong className="text-[var(--w-text)]">{payment.majuChallan.office}</strong> at MAJU and ask for a ProCUP 2027 challan of{" "}
                    <strong className="text-[var(--w-text)]">{pkr(amount)}</strong>.
                  </li>
                  <li>Pay the challan and take a clear photo of your paid copy.</li>
                  <li>Enter the challan details below and attach the photo. We&apos;ll email your team a confirmation when you submit.</li>
                </ol>
              ) : (
                <ol className="mt-3 grid list-decimal gap-1 pl-5 text-[var(--w-muted)]">
                  <li>
                    Bank transfer
                    <ul className="mt-1 grid list-disc gap-0.5 pl-5">
                      <li>
                        Bank Name: <strong className="text-[var(--w-text)]">{payment.bank.bankName}</strong>
                      </li>
                      <li>
                        Bank Account Title: <strong className="text-[var(--w-text)]">{payment.bank.accountTitle}</strong>
                      </li>
                      <li>
                        Bank Account (IBAN): <strong className="select-all text-[var(--w-text)]">{payment.bank.iban}</strong>
                      </li>
                      <li>
                        Account Number: <strong className="select-all text-[var(--w-acc2)]">{payment.bank.accountNumber}</strong>
                      </li>
                    </ul>
                  </li>
                  <li>Take a screenshot of the payment confirmation and attach it below.</li>
                  <li>Fill in the payment details. We&apos;ll email your team a confirmation when you submit.</li>
                </ol>
              )}
            </div>

            {maju ? (
              <>
                <Group title="Challan details">
                  <Text label="Challan ID" hint={`As printed on the paid ${payment.majuChallan.short} challan`} name="tid" required autoCapitalize="characters" reg={register("tid")} errors={errors} />
                  <Text label="Amount paid (PKR)" hint={`Should be ${amount}`} name="amountPaid" required type="number" inputMode="numeric" min={1} reg={register("amountPaid")} errors={errors} />
                  <Text label="Date the challan was paid" name="paymentDate" required type="date" reg={register("paymentDate")} errors={errors} />
                </Group>
                <input type="hidden" {...register("screenshot")} />
                <ScreenshotField
                  value={watch("screenshot") || ""}
                  onChange={(v) => setValue("screenshot", v, { shouldValidate: true })}
                  errors={errors}
                  label="Photo of the paid challan"
                  hint="A clear photo or scan of your paid SFC challan, with the challan ID, amount and paid stamp visible."
                  noun="challan photo"
                />
              </>
            ) : (
              <>
                <Group title="Payment details">
                  <Text label="Transaction ID (TID)" hint="Exactly as shown in the payment SMS or app" name="tid" required autoCapitalize="characters" reg={register("tid")} errors={errors} />
                  <Text label="Amount paid (PKR)" hint={`Should be ${amount}`} name="amountPaid" required type="number" inputMode="numeric" min={1} reg={register("amountPaid")} errors={errors} />
                  <Text label="Name of the account the payment was sent from" name="payerName" required reg={register("payerName")} errors={errors} />
                  <Text label="Mobile number the payment was sent from" name="payerMobile" required type="tel" inputMode="tel" placeholder="03xx xxxxxxx" reg={register("payerMobile")} errors={errors} />
                  <Text label="Date of payment" name="paymentDate" required type="date" reg={register("paymentDate")} errors={errors} />
                </Group>
                <input type="hidden" {...register("screenshot")} />
                <ScreenshotField value={watch("screenshot") || ""} onChange={(v) => setValue("screenshot", v, { shouldValidate: true })} errors={errors} />
              </>
            )}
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
              videos being taken at the event. I understand that fees are non-refundable once registration is done. *
            </Check>
            <p className="border-l-4 border-[var(--w-acc2)] pl-4 text-sm text-[var(--w-muted)]">
              <strong className="text-[var(--w-text)]">No refunds.</strong> Once your registration is submitted, the fee will not be refunded.
            </p>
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
