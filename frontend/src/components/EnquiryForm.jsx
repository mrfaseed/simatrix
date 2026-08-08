import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useToast } from "./ui";
import { Button, Field } from "./ui";

const EMPTY = { name: "", phone: "", email: "", course_id: "", message: "" };

// local luxe input — electric-blue focus ring, soft slate borders,
// matching the Simatrix mark's sky-blue-to-violet identity
const luxeInput =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus:border-[#1EA7E8] focus:outline-none focus:ring-2 focus:ring-[#7B2FCB]/25 hover:border-slate-300";

export default function EnquiryForm({ courses = [], compact = false, type = "contact" }) {
  const toast = useToast();
  const [form, setForm] = useState(() => ({
    ...EMPTY,
    course_id: courses.length === 1 ? String(courses[0]?.id || "") : "",
  }));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (courses.length === 1 && !form.course_id) {
      setForm((f) => ({ ...f, course_id: String(courses[0].id) }));
    }
  }, [courses, form.course_id]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createEnquiry({
        ...form,
        course_id: form.course_id || null,
        type,
      });
      toast.success(res.message || "Enquiry submitted!");
      setForm(EMPTY);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className={compact ? "space-y-4" : "grid gap-4 sm:grid-cols-2"}>
        <Field label="Full Name" required>
          <input className={luxeInput} value={form.name} onChange={set("name")} placeholder="Your name" />
        </Field>
        <Field label="Phone" required>
          <input className={luxeInput} value={form.phone} onChange={set("phone")} placeholder="Mobile number" />
        </Field>
        <Field label="Email">
          <input className={luxeInput} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" />
        </Field>
        {courses.length > 1 ? (
          <Field label="Interested Course">
            <select className={luxeInput} value={form.course_id} onChange={set("course_id")}>
              <option value="">Select a course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
        ) : courses.length === 1 ? (
          <Field label="Interested Course">
            <input className={luxeInput} type="text" value={courses[0].title} readOnly />
            <input type="hidden" name="course_id" value={form.course_id} />
          </Field>
        ) : null}
      </div>

      <Field label="Message">
        <textarea
          className={`${luxeInput} resize-none`}
          rows={compact ? 2 : 3}
          value={form.message}
          onChange={set("message")}
          placeholder="Tell us what you'd like to learn..."
        />
      </Field>

      <button
        type="submit"
        disabled={submitting}
        data-cursor="hover"
        className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#150f3d]/30 ring-1 ring-[#7B2FCB]/30 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#241C6B]/30 hover:ring-[#7B2FCB]/60 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        style={{ background: "#241C6B" }}
      >
        {/* sky-blue → violet sheen sweep on hover, tracing the logo's own gradient */}
        <span
          className="pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full"
          style={{ background: "linear-gradient(90deg, transparent, rgba(30,167,232,0.2), rgba(123,47,203,0.2), transparent)" }}
        />
        {submitting ? (
          <>
            <i className="ti ti-loader-2 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            Submit Enquiry
            <i className="ti ti-send text-[#4FC3F7] transition-transform duration-500 group-hover:translate-x-0.5" />
          </>
        )}
      </button>
    </form>
  );
}