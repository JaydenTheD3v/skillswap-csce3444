import { Link } from "react-router-dom";
import {
  Search,
  UsersRound,
  GraduationCap,
  MessagesSquare,
  CalendarDays,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import heroStudent from "../Assets/hero-student.png";
import programming from "../Assets/programming.png";
import math from "../Assets/math.png";
import graphicDesign from "../Assets/graphic-design.png";
import webDevelopment from "../Assets/web-development.png";
import studyStrategies from "../Assets/study-strategies.png";
import untEagle from "../Assets/untEagle.png";

const features = [
  {
    title: "Learn New Skills",
    description: "Get help from students who know their stuff.",
    icon: GraduationCap,
  },
  {
    title: "Teach What You Know",
    description: "Share your skills and help others succeed.",
    icon: UsersRound,
  },
  {
    title: "Study Together",
    description: "Find study partners and build your network.",
    icon: MessagesSquare,
  },
  {
    title: "Schedule Sessions",
    description: "Set up 1:1 or group sessions that work for you.",
    icon: CalendarDays,
  },
];

const popularSkills = [
  {
    title: "Programming",
    description: "Web dev, Python, Java & more",
    image: programming,
  },
  {
    title: "Math",
    description: "Calculus, Algebra, Statistics",
    image: math,
  },
  {
    title: "Graphic Design",
    description: "Design, Branding, Digital Art",
    image: graphicDesign,
  },
  {
    title: "Web Development",
    description: "HTML, CSS, React, Node.js",
    image: webDevelopment,
  },
  {
    title: "Study Strategies",
    description: "Note-taking, Test Prep, Time Mgmt",
    image: studyStrategies,
  },
];

export default function Home() {
  return (
    <div className="w-full bg-white text-slate-950">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50/70 via-white to-green-50">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-14 md:px-12 lg:min-h-[490px] lg:grid-cols-2 lg:gap-8 lg:py-12">

          {/* HERO TEXT */}
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-500 shadow-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Students helping students
            </div>

            <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl xl:text-7xl">
              Share Skills.
              <br />
              Learn{" "}
              <span className="relative text-emerald-700">
                Together.
                <span className="absolute -bottom-2 left-0 h-1 w-full rounded-full bg-emerald-600" />
              </span>
            </h1>

            <p className="mt-9 max-w-xl text-lg leading-relaxed text-slate-500">
              SkillSwap connects students who want to teach, learn,
              and grow — all in one community.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/discover"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-600 px-7 py-4 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700"
              >
                <Search size={21} />
                Explore Skills
              </Link>

              <Link
                to="/discover"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-emerald-600 bg-white px-7 py-4 font-semibold text-emerald-700 transition hover:-translate-y-0.5 hover:bg-emerald-50"
              >
                <UsersRound size={21} />
                Find Study Partners
              </Link>
            </div>
          </div>

          {/* HERO ART */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-8 rounded-[40%] bg-emerald-100/60 blur-3xl" />

            <div className="relative w-full">
            <img
              src={heroStudent}
              alt="UNT student working on a laptop"
              className="relative z-10 h-auto w-full object-contain"
            />
              {/* DECORATIVE CROWN */}
              <div
                aria-hidden="true"
                className="absolute -left-5 top-1/2 z-20 -rotate-12 text-6xl font-black text-emerald-600"
              >
                
              </div>

              {/* UNT MARK PLACEMENT */}

            </div>
          </div>
        </div>
      </section>

      {/* FEATURE CARDS */}
      <section className="relative z-10 bg-white px-6 py-8 md:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <Icon size={30} strokeWidth={2} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    {feature.title}
                  </h2>

                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* POPULAR SKILLS */}
      <section className="bg-white px-6 pb-20 pt-8 md:px-12">
        <div className="mx-auto max-w-[1440px]">

          {/* SECTION HEADER */}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-emerald-700">
                <Sparkles size={18} />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Explore the community
                </span>
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Popular Skills
              </h2>

              <p className="mt-2 text-slate-500">
                See what students are learning and teaching right now.
              </p>
            </div>

            <Link
              to="/discover"
              className="inline-flex items-center gap-2 font-semibold text-emerald-700 transition hover:gap-3"
            >
              View All
              <ArrowRight size={20} />
            </Link>
          </div>

          {/* SKILL CARDS */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {popularSkills.map((skill) => (
              <Link
                key={skill.title}
                to="/discover"
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-32 overflow-hidden">
                  <img
                    src={skill.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      {skill.title}
                    </h3>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {skill.description}
                    </p>
                  </div>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                    <ChevronRight size={20} />
                  </span>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>
    </div>
  );
}