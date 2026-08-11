import { useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl } from "../api/client";
import { courseLogo, courseIcon } from "../lib/courseLogo";
import { Badge } from "./ui";

const TIER_STYLES = {
  premium: "bg-brand-violet/10 text-brand-violet border-brand-violet/20",
  budget: "bg-brand-primary/10 text-brand-primary border-brand-primary/20",
  classic: "bg-brand-indigo/10 text-brand-indigo border-brand-indigo/20",
};

export default function CourseCard({ course }) {
  const [imgError, setImgError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const logo = courseLogo(course);
  const showUploaded = course.image && !imgError;
  const showLogo = !showUploaded && logo && !logoError;
  const iconClass = !showUploaded && !showLogo ? courseIcon(course) : null;

  return (
    <Link
      to={`/courses/${course.slug}`}
      data-cursor="hover"
      className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border-default bg-bg-surface transition-all duration-200 hover:-translate-y-1 hover:bg-bg-surface-elevated hover:border-brand-primary/25 hover:shadow-xl hover:shadow-brand-primary/5"
    >
      {/* Top indicator line */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px scale-x-0 transition-transform duration-300 group-hover:scale-x-100 bg-gradient-to-r from-transparent via-brand-primary to-transparent"
      />

      {/* Media panel */}
      {showUploaded ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-bg-surface">
          <img
            src={mediaUrl(course.image)}
            alt={course.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-bg-main/60 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85"
          />
        </div>
      ) : (
        <div className="relative grid aspect-[16/9] place-items-center overflow-hidden border-b border-border-default bg-bg-surface-elevated">
          <div className="bg-dotgrid absolute inset-0 opacity-10" />
          
          {showLogo ? (
            <img
              src={logo.src}
              alt={logo.label}
              onError={() => setLogoError(true)}
              className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-110"
            />
          ) : (
            <span className="grid h-16 w-16 place-items-center rounded-[var(--radius-md)] bg-brand-primary/10 text-brand-primary text-3xl transition-transform duration-300 group-hover:scale-110">
              <i className={iconClass} />
            </span>
          )}
        </div>
      )}

      {/* Card Info content */}
      <div className="relative flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          <Badge className={TIER_STYLES[course.tier] || TIER_STYLES.classic}>
            {course.tier}
          </Badge>
          {course.duration && (
            <span className="flex items-center gap-1.5 text-xs text-text-muted">
              <i className="ti ti-clock" /> {course.duration}
            </span>
          )}
        </div>

        <h3 className="mt-3.5 font-display text-lg font-bold tracking-tight text-text-primary transition-colors duration-200 group-hover:text-brand-primary">
          {course.title}
        </h3>
        
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-text-muted line-clamp-3">
          {course.summary}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-border-default pt-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">{course.level}</span>
          <span className="flex items-center gap-1 text-sm font-bold text-text-primary group-hover:text-brand-primary transition-colors">
            Details
            <i className="ti ti-arrow-right text-brand-primary transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}