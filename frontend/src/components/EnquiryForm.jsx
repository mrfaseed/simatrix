import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useToast } from "./ui";
import { Button, Field, inputClass } from "./ui";

const EMPTY = { name: "", phone: "", email: "", course_id: "", message: "" };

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
          <input className={inputClass} value={form.name} onChange={set("name")} placeholder="Your name" />
        </Field>
        <Field label="Phone" required>
          <input className={inputClass} value={form.phone} onChange={set("phone")} placeholder="Mobile number" />
        </Field>
        <Field label="Email">
          <input className={inputClass} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" />
        </Field>
        {courses.length > 1 ? (
          <Field label="Interested Course">
            <select className={inputClass} value={form.course_id} onChange={set("course_id")}>
              <option value="">Select a course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </Field>
        ) : courses.length === 1 ? (
          <Field label="Interested Course">
            <input className={inputClass} type="text" value={courses[0].title} readOnly />
            <input type="hidden" name="course_id" value={form.course_id} />
          </Field>
        ) : null}
      </div>

      <Field label="Message">
        <textarea
          className={`${inputClass} resize-none`}
          rows={compact ? 2 : 3}
          value={form.message}
          onChange={set("message")}
          placeholder="Tell us what you'd like to learn..."
        />
      </Field>

      <Button
        type="submit"
        disabled={submitting}
        variant="primary"
        size="md"
        className="w-full flex justify-center items-center gap-2"
      >
        {submitting ? (
          <>
            <i className="ti ti-loader-2 animate-spin" />
            Submitting…
          </>
        ) : (
          <>
            Submit Enquiry
            <i className="ti ti-send transition-transform duration-200 group-hover:translate-x-0.5" />
          </>
        )}
      </Button>
    </form>
  );
}