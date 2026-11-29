import type { Metadata } from "next";
import { Backdrop } from "@/components/world/Backdrop";
import { WorldHero } from "@/components/world/WorldHero";
import { Section } from "@/components/ui/Section";
import { RegisterHub } from "@/components/competition/RegisterHub";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Register",
  description: `Register your team for Build Karo, Logic Lagao or Finovate at ProCUP 2027. Open to all students and learners across Pakistan, colleges first. Registrations close ${site.event.registrationClosesLabel}.`,
  alternates: { canonical: "/register" },
  openGraph: { url: "/register" },
};

export default function RegisterPage() {
  return (
    <div data-world="obsidian">
      <WorldHero world="obsidian" backdrop={<Backdrop world="obsidian" height="70%" />} minH="min-h-[46svh]">
        <div className="container-x flex min-h-[46svh] flex-col justify-end pb-10 pt-[calc(var(--nav-h)+40px)]">
          <p className="eyebrow">Registration</p>
          <h1 className="h-display mt-3 text-5xl sm:text-7xl">
            Pick your world. <span className="text-[var(--w-acc)]">Register your team.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-[var(--w-text)]/90">
            Open to all students and learners across Pakistan, colleges first. Registrations close {site.event.registrationClosesLabel}.
          </p>
        </div>
      </WorldHero>
      <Section id="forms" className="pt-8 sm:pt-10">
        <RegisterHub />
      </Section>
    </div>
  );
}
