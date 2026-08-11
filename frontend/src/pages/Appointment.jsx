import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Section, PageHero, Reveal } from "../components/ui";
import EnquiryForm from "../components/EnquiryForm";
import { useSeo } from "../lib/useSeo";

export default function Appointment() {
  const [courses, setCourses] = useState([]);

  useSeo({
    title: "Book an Appointment · Simatrix Academy",
    description: "Schedule a visit or a call with our counselors. Get free course counselling and a personalized learning roadmap at Simatrix Academy.",
    canonical: "/appointment",
  });

  useEffect(() => {
    api.getCourses().then((res) => setCourses(res.data)).catch(() => {});
  }, []);

  return (
    <div className="bg-bg-main min-h-screen text-text-primary">
      <PageHero title="Book an Appointment"
        subtitle="Schedule a visit or a call with our counselors. Pick a course you're interested in and we'll do the rest." />

      <Section className="grid gap-10 py-14 lg:grid-cols-2 bg-bg-main">
        <Reveal>
          <h2 className="font-display text-2xl font-bold text-text-primary">What to expect</h2>
          <ul className="mt-5 space-y-4 text-sm text-text-muted">
            {[
              ["ti-clock", "A 30-minute, no-pressure conversation about your goals."],
              ["ti-map-2", "Meet us at our Madurai head office or any branch."],
              ["ti-phone", "Prefer a call? We'll reach out at a time that suits you."],
              ["ti-gift", "Free course counselling and a personalized roadmap."],
            ].map(([icon, text], i) => (
              <Reveal as="li" key={text} delay={100 + i * 80} className="group flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius-md)] text-brand-primary bg-bg-surface-elevated border border-border-default transition-transform duration-200 group-hover:scale-105">
                  <i className={`ti ${icon} text-lg`} />
                </span>
                <span className="pt-1.5">{text}</span>
              </Reveal>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120} className="rounded-[var(--radius-xl)] border border-border-default bg-bg-surface p-6 shadow-2xl">
          <h2 className="font-display text-xl font-bold text-text-primary">Request an Appointment</h2>
          <p className="mt-1 text-sm text-text-muted">We'll confirm your slot over phone or email.</p>
          <div className="mt-5">
            <EnquiryForm courses={courses} type="appointment" />
          </div>
        </Reveal>
      </Section>
    </div>
  );
}
