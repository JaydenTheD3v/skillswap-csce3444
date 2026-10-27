import { useState } from "react";
import {
  CalendarDays,
  Clock3,
  BookOpen,
  UsersRound,
  Plus,
  CheckCircle2,
  ArrowRight,
  LogOut,
  Sparkles,
} from "lucide-react";

const initialSessions = [
  {
    id: 1,
    title: "Python Basics",
    skill: "Python",
    date: "2026-11-10",
    time: "14:00",
    description: "Learn Python fundamentals together.",
  },
];

export default function Sessions() {
  const [sessions, setSessions] = useState(initialSessions);
  const [joinedSessions, setJoinedSessions] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    skill: "",
    date: "",
    time: "",
    description: "",
  });

  const [notification, setNotification] = useState(null);

  const inputStyle =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10";

  const labelStyle =
    "mb-2 block text-sm font-semibold text-slate-700";

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function showNotification(message, type = "success") {
    setNotification({ message, type });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setNotification(null);

    const { title, skill, date, time, description } = formData;

    if (!title.trim() || !skill.trim() || !date || !time) {
      showNotification("Please complete all required fields.", "error");
      return;
    }

    if (new Date(`${date}T${time}`).getTime() <= Date.now()) {
      showNotification("Please select a future date and time.", "error");
      return;
    }

    const newSession = {
      id: crypto.randomUUID(),
      title: title.trim(),
      skill: skill.trim(),
      date,
      time,
      description: description.trim(),
    };

    setSessions((previous) => [...previous, newSession]);

    setFormData({
      title: "",
      skill: "",
      date: "",
      time: "",
      description: "",
    });

    showNotification("Your study session has been created!");
  }

  function handleJoin(sessionId) {
    if (joinedSessions.includes(sessionId)) return;

    setJoinedSessions((previous) => [...previous, sessionId]);

    showNotification("You're in! You've joined the study session.");
  }

  function handleLeave(sessionId) {
    setJoinedSessions((previous) =>
      previous.filter((id) => id !== sessionId)
    );

    showNotification("You have left the study session.");
  }

  function formatDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatTime(timeString) {
    const [hours, minutes] = timeString.split(":").map(Number);

    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
      "en-US",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    );
  }

  const joined = sessions.filter((session) =>
    joinedSessions.includes(session.id)
  );

  return (
    <section className="mx-auto w-full max-w-7xl pb-16">

      {/* PAGE HEADER */}
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
          LEARN TOGETHER
        </span>

        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-emerald-950">
          Study Sessions
        </h1>

        <p className="mt-2 text-slate-500">
          Create a session, explore upcoming opportunities, and learn
          alongside your campus community.
        </p>
      </div>

      {/* NOTIFICATION */}
      {notification && (
        <div
          role="status"
          className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-5 py-4 text-sm font-medium ${
            notification.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <span>{notification.message}</span>

          <button
            type="button"
            onClick={() => setNotification(null)}
            className="font-bold"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* MAIN GRID */}
      <div className="grid gap-8 lg:grid-cols-[420px_minmax(0,1fr)]">

        {/* CREATE SESSION */}
        <div className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Plus size={28} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-emerald-950">
                Create a Session
              </h2>

              <p className="text-sm text-slate-500">
                Share what you know.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label htmlFor="session-title" className={labelStyle}>
                Session Title
              </label>

              <input
                id="session-title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Intro to JavaScript"
                className={inputStyle}
                required
              />
            </div>

            <div>
              <label htmlFor="session-skill" className={labelStyle}>
                Skill / Topic
              </label>

              <input
                id="session-skill"
                name="skill"
                type="text"
                value={formData.skill}
                onChange={handleChange}
                placeholder="e.g. Programming"
                className={inputStyle}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <label htmlFor="session-date" className={labelStyle}>
                  Date
                </label>

                <input
                  id="session-date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  className={inputStyle}
                  required
                />
              </div>

              <div>
                <label htmlFor="session-time" className={labelStyle}>
                  Time
                </label>

                <input
                  id="session-time"
                  name="time"
                  type="time"
                  value={formData.time}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="session-description" className={labelStyle}>
                Description (Optional)
              </label>

              <textarea
                id="session-description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="What will students learn?"
                rows={4}
                className={`${inputStyle} resize-none`}
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 font-semibold text-white transition hover:bg-emerald-700"
            >
              <Plus className="flex flex-col " size={19} />
              Create Session
            </button>
          </form>
        </div>

        {/* UPCOMING SESSIONS */}
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-emerald-950">
                Upcoming Sessions
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Find a session that interests you.
              </p>
            </div>

            <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
              {sessions.length} Available
            </span>
          </div>

          {sessions.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <CalendarDays
                size={42}
                className="mx-auto mb-4 text-emerald-500"
              />

              <p className="font-semibold text-slate-700">
                No sessions scheduled yet.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Create the first learning session!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.map((session) => {
                const isJoined = joinedSessions.includes(session.id);

                return (
                  <article
                    key={session.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between gap-4">
                      <div>
                        <span className="mb-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                          {session.skill}
                        </span>

                        <h3 className="text-xl font-bold text-emerald-950">
                          {session.title}
                        </h3>
                      </div>

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <BookOpen size={23} />
                      </div>
                    </div>

                    <div className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={17} />
                        {formatDate(session.date)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock3 size={17} />
                        {formatTime(session.time)}
                      </span>
                    </div>

                    {session.description && (
                      <p className="mb-5 text-sm leading-relaxed text-slate-600">
                        {session.description}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => handleJoin(session.id)}
                      disabled={isJoined}
                      className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                        isJoined
                          ? "cursor-default bg-emerald-100 text-emerald-700"
                          : "bg-emerald-600 text-white hover:bg-emerald-700"
                      }`}
                    >
                      {isJoined ? (
                        <>
                          <CheckCircle2 size={18} />
                          Joined
                        </>
                      ) : (
                        <>
                          <UsersRound size={18} />
                          Join Session
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* JOINED SESSIONS */}
      <div className="mt-12">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 size={25} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-emerald-950">
              My Joined Sessions
            </h2>

            <p className="text-sm text-slate-500">
              Keep track of the sessions you've joined.
            </p>
          </div>
        </div>

        {joined.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-10 text-center">
            <Sparkles
              size={32}
              className="mx-auto mb-3 text-emerald-500"
            />

            <p className="font-semibold text-slate-700">
              You haven't joined any sessions yet.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Explore the available sessions above to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {joined.map((session) => (
              <article
                key={session.id}
                className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6"
              >
                <h3 className="text-lg font-bold text-emerald-950">
                  {session.title}
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  {session.skill} • {formatDate(session.date)} at{" "}
                  {formatTime(session.time)}
                </p>

                {session.description && (
                  <p className="mt-3 text-sm text-slate-500">
                    {session.description}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handleLeave(session.id)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Leave Session
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}