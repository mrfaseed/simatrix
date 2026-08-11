import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Section, Reveal } from "../components/ui";
import EnquiryForm from "../components/EnquiryForm";
import MapEmbed from "../components/MapEmbed";
import { useSeo } from "../lib/useSeo";

export default function Contact() {
  const [courses, setCourses] = useState([]);
  const [branch, setBranch] = useState(null);
  const [mapSrc, setMapSrc] = useState(null);

  const contactAddress = branch?.address || "227, IInd Floor, Church Road, Anna Nagar, Madurai - 625020, Tamil Nadu";
  const contactPhone = branch?.phone || "096777 81155 / 096777 24437";
  const contactHours = branch?.hours || "Monday - Saturday: 9 AM - 7 PM\nSunday: 10 AM - 3 PM";

  useSeo({
    title: "Contact Us · Simatrix Academy",
    description: branch
      ? `Get in touch with Simatrix Academy, ${branch.name}. Call ${branch.phone || "096777 81155"}, email info@simatrixacademy.com, or send us a message and we'll respond within one business day.`
      : "Get in touch with Simatrix Academy, Madurai. Call 096777 81155, email info@simatrixacademy.com, or send us a message and we'll respond within one business day.",
    canonical: "/contact",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: "Simatrix Academy",
      email: "info@simatrixacademy.com",
      telephone: branch?.phone || "+91-96777-81155",
      address: {
        "@type": "PostalAddress",
        streetAddress: branch?.address || "227, IInd Floor, Church Road, Anna Nagar",
        addressLocality: branch?.name || "Madurai",
        postalCode: branch?.postal_code || "625020",
        addressRegion: branch?.region || "Tamil Nadu",
        addressCountry: "IN",
      },
    },
  });

  useEffect(() => {
    api.getCourses().then((res) => setCourses(res.data)).catch(() => {});
    api.getBranches()
      .then((res) => {
        const viruthunagar = res.data.find((b) => /viruthunagar/i.test(`${b.name || ""} ${b.address || ""}`));
        const selectedBranch = viruthunagar || res.data.find((b) => b.is_primary) || res.data[0];
        if (selectedBranch) {
          setBranch(selectedBranch);
          setMapSrc(selectedBranch.map_src);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-bg-main min-h-screen text-text-primary">
      {/* ── Hero section ── */}
      <section className="relative overflow-hidden bg-bg-main py-20 text-text-primary border-b border-border-default">
        <div className="pointer-events-none absolute -left-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-primary/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-brand-violet/5 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-10" />
        
        <Section className="relative">
          <div className="reveal flex items-center gap-3">
            <span className="h-px w-10 bg-brand-primary/60" />
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-primary">Get In Touch</span>
          </div>
          <h1 className="reveal mt-5 font-display text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl" style={{ "--d": "80ms" }}>Contact Us</h1>
          <p className="reveal mt-4 max-w-2xl text-lg text-text-muted" style={{ "--d": "160ms" }}>
            Have a question or ready to enroll? Reach out and our team will get
            back to you shortly.
          </p>
        </Section>
      </section>

      {/* ── Info & Form grid ── */}
      <Section className="grid gap-10 py-14 lg:grid-cols-2 bg-bg-main">
        <div>
          <Reveal as="h2" className="font-display text-2xl font-bold text-text-primary">Contact Information</Reveal>
          <div className="mt-6 space-y-5">
            <ContactItem icon="ti-map-pin" title="Office Address" delay={80}>
              {contactAddress}
            </ContactItem>
            <ContactItem icon="ti-phone" title="Phone Numbers" delay={160}>
              {contactPhone.split("/").map((phone, idx) => (
                <span key={idx}>
                  <a href={`tel:${phone.trim().replace(/\s/g, "")}`} className="hover:text-brand-primary transition-colors">
                    {phone.trim()}
                  </a>
                  {idx < contactPhone.split("/").length - 1 ? " / " : ""}
                </span>
              ))}
            </ContactItem>
            <ContactItem icon="ti-mail" title="Email Support" delay={240}>
              <a href="mailto:info@simatrixacademy.com" className="hover:text-brand-primary transition-colors">
                info@simatrixacademy.com
              </a>
            </ContactItem>
            <ContactItem icon="ti-clock" title="Working Hours" delay={320}>
              {contactHours.split("\n").map((line, idx) => (
                <span key={idx}>
                  {line}
                  {idx < contactHours.split("\n").length - 1 ? <br /> : null}
                </span>
              ))}
            </ContactItem>
          </div>

          <Reveal delay={360} className="mt-8 flex gap-3">
            <a href="https://wa.me/919677781155" target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors">
              <i className="ti ti-brand-whatsapp" /> WhatsApp
            </a>
            <a href="tel:09677781155"
              className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-brand-primary px-5 py-2.5 text-sm font-semibold text-text-primary hover:brightness-110 shadow-lg shadow-brand-primary/10 transition-all">
              <i className="ti ti-phone" /> Call Now
            </a>
          </Reveal>
        </div>

        <Reveal delay={120} className="rounded-[var(--radius-xl)] border border-border-default bg-bg-surface p-6 shadow-2xl">
          <h2 className="font-display text-xl font-bold text-text-primary">Send us a message</h2>
          <p className="mt-1 text-sm text-text-muted">We'll respond within one business day.</p>
          <div className="mt-5">
            <EnquiryForm courses={courses} />
          </div>
        </Reveal>
      </Section>

      <Section className="pb-16 bg-bg-main">
        <Reveal className="overflow-hidden rounded-[var(--radius-xl)] border border-border-default bg-bg-surface">
          <div className="aspect-[21/9]">
            <MapEmbed src={mapSrc} title="Simatrix Academy head office map" />
          </div>
        </Reveal>
      </Section>
    </div>
  );
}

function ContactItem({ icon, title, children, delay = 0 }) {
  return (
    <Reveal delay={delay} className="group flex gap-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-md)] text-brand-primary bg-bg-surface-elevated border border-border-default text-xl group-hover:scale-105 transition-transform duration-200">
        <i className={`ti ${icon}`} />
      </span>
      <div>
        <div className="font-bold text-text-primary">{title}</div>
        <div className="mt-0.5 text-sm text-text-muted">{children}</div>
      </div>
    </Reveal>
  );
}
