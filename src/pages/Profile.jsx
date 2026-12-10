import { useState } from "react";
import { saveProfile } from "../services/platform";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  BookOpen,
  Sparkles,
  ArrowRight,
  MapPin,
  Pencil,
  UserRound,
} from "lucide-react";

import AddSkill from "../components/addSkill";

export default function Profile({ initialProfile }) {
  const [profile, onChange] = useState({
    ...initialProfile,
    major: initialProfile.major ?? "",
    bio: initialProfile.bio ?? "",
    availability: initialProfile.availability ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const student = { ...profile, school: "University of North Texas" };

  function edit(next) {
    onChange(next);
    setStatus("Unsaved changes");
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!profile.name.trim()) {
      setError("Enter your name.");
      return;
    }
    setSaving(true);
    try {
      onChange(await saveProfile(profile.id, profile));
      setStatus("Profile saved.");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const initials = student.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="mx-auto w-full max-w-6xl pb-16">

      {/* PAGE HEADING */}
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          YOUR SKILLSWAP SPACE
        </span>

        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-emerald-950">
          My Profile
        </h1>

        <p className="mt-2 text-slate-500">
          Edit your details and skill lists, then select Save profile to share them in Discover.
        </p>
      </div>

      {/* PROFILE CARD */}
      <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm">

        {/* PROFILE HEADER */}
        <div className="relative bg-gradient-to-br from-emerald-50 via-green-50 to-white px-6 pb-10 pt-10 sm:px-10">

          {/* DECORATIVE ELEMENT */}
          <div
            aria-hidden="true"
            className="absolute right-8 top-8 text-emerald-200"
          >
            <Sparkles size={72} strokeWidth={1} />
          </div>

          <div className="relative z-10 flex flex-col items-start gap-6 sm:flex-row sm:items-center">

            {/* AVATAR */}
            <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full border-[6px] border-white bg-emerald-600 text-4xl font-extrabold text-white shadow-lg shadow-emerald-900/15">
              {initials || <UserRound size={54} />}
            </div>

            {/* STUDENT DETAILS */}
            <div className="flex-1">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                SkillSwap Member
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
                {student.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <GraduationCap size={18} className="text-emerald-700" />
                  {student.major}
                </span>

                <span className="flex items-center gap-2">
                  <MapPin size={18} className="text-emerald-700" />
                  {student.school}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* ABOUT ME */}
        <div className="border-t border-emerald-100 px-6 py-8 sm:px-10">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-emerald-950">
              About Me
            </h3>

            <span className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <Pencil size={16} />
              My Story
            </span>
          </div>

          <p className="max-w-3xl leading-8 text-slate-600">
            {student.bio}
          </p>
          <form id="profile-details" onSubmit={submit} className="mt-4 space-y-3">
            <fieldset disabled={saving} className="space-y-3">
              {[
                ["name", "Name", 100],
                ["major", "Major", 120],
                ["bio", "Bio", 1000],
                ["availability", "Availability", 200],
              ].map(([field, label, limit]) => (
                <label key={field} className="block">
                  {label}
                  {field === "bio" ? (
                    <textarea className="field" rows={3} maxLength={limit} value={profile[field]}
                      onChange={(event) => edit({ ...profile, [field]: event.target.value })} />
                  ) : (
                    <input className="field" maxLength={limit} value={profile[field]} required={field === "name"}
                      onChange={(event) => edit({ ...profile, [field]: event.target.value })} />
                  )}
                </label>
              ))}
            </fieldset>
          </form>
        </div>
      </div>

      {/* SKILL MANAGEMENT */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">

        {/* TEACHING SKILLS */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="mb-6 flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <GraduationCap size={27} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-emerald-950">
                Skills I Can Teach
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Share your knowledge and help other students grow.
              </p>
            </div>
          </div>

          <AddSkill
            disabled={saving}
            skills={profile.skills}
            label="skills I can teach"
            onChange={(skills) =>
              edit({ ...profile, skills })
            }
          />
        </div>

        {/* LEARNING SKILLS */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="mb-6 flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
              <BookOpen size={27} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-emerald-950">
                Skills I Want to Learn
              </h3>

              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Discover something new and connect with students who can help.
              </p>
            </div>
          </div>

          <AddSkill
            disabled={saving}
            skills={profile.wanted}
            label="skills I want to learn"
            onChange={(wanted) =>
              edit({ ...profile, wanted })
            }
          />
        </div>

      </div>

      <div className="mt-5">
        <button form="profile-details" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </button>
        <p role="status">{status}</p>
        {error && <p role="alert">{error}</p>}
      </div>

      {/* MATCH CTA */}
      <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl bg-emerald-950 p-8 text-white sm:flex-row sm:p-10">

        <div>
          <h3 className="text-2xl font-bold">
            Ready to find your people?
          </h3>

          <p className="mt-2 text-emerald-100">
            Discover students whose skills complement yours.
          </p>
        </div>

        <Link
          to="/discover"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl text-emerald-900 bg-white px-6 py-3 font-semibold  transition hover:bg-emerald-50"
        >
          Find Skill Matches
          <ArrowRight size={19} />
        </Link>

      </div>
    </section>
  );
}