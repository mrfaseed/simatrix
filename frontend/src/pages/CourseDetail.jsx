import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, mediaUrl } from "../api/client";
import { Section, Spinner, Button, Reveal } from "../components/ui";
import { courseLogo, courseIcon } from "../lib/courseLogo";
import { useSeo } from "../lib/useSeo";
import EnquiryForm from "../components/EnquiryForm";

export default function CourseDetail() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setCourse(null);
    api.getCourse(slug).then((res) => setCourse(res.data)).catch((e) => setError(e.message));
  }, [slug]);

  useSeo(
    course
      ? {
          title: `${course.title} · Simatrix Academy`,
          description: course.summary,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "Course",
            name: course.title,
            description: course.summary,
            provider: { "@type": "Organization", name: "Simatrix Academy" },
          },
        }
      : { title: "Course · Simatrix Academy" }
  );

  if (error)
    return (
      <Section className="py-24 text-center bg-bg-main">
        <p className="text-rose-500 font-semibold">{error}</p>
        <Button as={Link} to="/courses" variant="outline" className="mt-6">
          Back to courses
        </Button>
      </Section>
    );

  if (!course)
    return (
      <div className="grid place-items-center py-32 bg-bg-main">
        <Spinner className="text-3xl" />
      </div>
    );

  const logo = courseLogo(course);

  return (
    <div className="bg-bg-main min-h-screen text-text-primary">
      {/* ── Hero section ── */}
      <section className="relative overflow-hidden bg-bg-main py-20 text-text-primary border-b border-border-default">
        {/* Ambient depth glows */}
        <div className="pointer-events-none absolute -left-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-primary/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-brand-violet/5 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-10" />

        <Section className="relative flex flex-col gap-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 text-sm text-text-muted">
              <Link to="/courses" className="transition-colors hover:text-brand-primary">Courses</Link>
              {course.category && (
                <>
                  <i className="ti ti-chevron-right text-xs text-border-default" />
                  <Link
                    to={`/courses?category=${course.category.slug}`}
                    className="transition-colors hover:text-brand-primary"
                  >
                    {course.category.name}
                  </Link>
                </>
              )}
            </nav>

            {/* Track Eyebrow */}
            <div className="mt-6 flex items-center gap-3">
              <span className="h-px w-10 bg-brand-primary/60" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-primary">
                {course.tier} Track
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-text-primary sm:text-5xl">
              {course.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-text-muted">{course.summary}</p>

            <div className="mt-7 flex flex-wrap gap-3 text-sm">
              <Badge icon="ti-clock" text={course.duration} />
              <Badge icon="ti-stairs" text={course.level} />
              <Badge icon="ti-award" text={`${course.tier} Track`} />
            </div>
          </div>

          {/* Logo plate */}
          <div className="shrink-0">
            <div className="grid h-32 w-32 place-items-center rounded-[var(--radius-xl)] border border-border-default bg-bg-surface p-6 shadow-2xl sm:h-36 sm:w-36">
              {logo ? (
                <img
                  src={logo.src}
                  alt={`${logo.label} logo`}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.nextElementSibling?.classList.remove("hidden");
                  }}
                />
              ) : null}
              <i className={`${courseIcon(course)} text-5xl text-brand-primary ${logo ? "hidden" : ""}`} />
            </div>
          </div>
        </Section>
      </section>

      {/* ── Body content ── */}
      <Section className="grid gap-12 py-16 lg:grid-cols-3 bg-bg-main">
        <div className="lg:col-span-2">
          {course.image && (
            <div className="group mb-10 aspect-[16/9] overflow-hidden rounded-[var(--radius-xl)] border border-border-default bg-bg-surface-elevated shadow-2xl">
              <img
                src={mediaUrl(course.image)}
                alt={course.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-102"
              />
            </div>
          )}

          {/* About section */}
          <div className="flex items-center gap-3 border-b border-border-default pb-4">
            <span className="h-px w-8 bg-brand-primary" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-text-primary">
              About this course
            </h2>
          </div>
          <p className="mt-5 leading-relaxed text-text-muted whitespace-pre-line">{course.description}</p>

          {/* Syllabus modules */}
          {course.syllabus?.length > 0 && (
            <>
              <div className="mt-12 flex items-center gap-3 border-b border-border-default pb-4">
                <span className="h-px w-8 bg-brand-primary" />
                <h2 className="font-display text-2xl font-bold tracking-tight text-text-primary">
                  What you'll learn
                </h2>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {course.syllabus.map((mod, i) => (
                  <Reveal
                    key={i}
                    delay={(i % 2) * 80}
                    className="group flex items-start gap-3.5 rounded-[var(--radius-md)] border border-border-default bg-bg-surface p-4 transition-all duration-200 hover:-translate-y-1 hover:border-brand-primary/25 hover:shadow-lg hover:shadow-brand-primary/5 hover:bg-bg-surface-elevated"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-primary/10 border border-brand-primary/20 text-xs font-bold text-brand-primary transition-transform group-hover:scale-105">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-text-muted">{mod}</span>
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Sidebar contact form */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 overflow-hidden rounded-[var(--radius-xl)] border border-border-default bg-bg-surface shadow-2xl">
            <div className="p-6">
              <h3 className="font-display text-xl font-bold tracking-tight text-text-primary">
                Enquire about this course
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                Get the full syllabus, fees and batch timings.
              </p>
              <div className="mt-5">
                <EnquiryForm courses={[course]} compact />
              </div>
            </div>
          </div>
        </aside>
      </Section>
    </div>
  );
}

function Badge({ icon, text }) {
  if (!text) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-surface px-3.5 py-1.5 text-xs text-text-muted shadow-sm">
      <i className={`ti ${icon} text-brand-primary`} /> {text}
    </span>
  );
}