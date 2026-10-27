import { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import { loadProfile, saveProfile } from "./services/profileStorage";
import { supabase } from "./lib/supabase";

import NavBar from "./components/NavBar";

import Home from "./pages/Home";
import Discover from "./pages/Discover";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import StudentProfile from "./pages/StudentProfile";
import Sessions from "./pages/Sessions";
import Login from "./pages/login";
import Register from "./pages/Register";

export default function App() {
  // PROFILE STATE
  const [profile, setProfile] = useState(loadProfile);
  const [saved, setSaved] = useState(true);
  const location = useLocation();

  const fullWidthPages = ["/", "/login", "/register"];

  const isFullWidth = fullWidthPages.includes(location.pathname);

  function updateProfile(next) {
    setProfile(next);
    setSaved(saveProfile(next));
  }

  // AUTHENTICATION STATE
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        console.error("Authentication error:", error.message);
      }

      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    }

    initializeAuth();

    // LISTEN FOR LOGIN / LOGOUT CHANGES
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (active) {
          setUser(session?.user ?? null);
          setAuthLoading(false);
        }
      }
    );

    // CLEANUP
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <>
      {/* NAVIGATION */}
      <NavBar
        user={user}
        authLoading={authLoading}
      />

      {/* APPLICATION ROUTES */}
      <main
        className={
          isFullWidth
            ? "w-full min-h-[75vh]"
            : "mx-auto w-full max-w-7xl min-h-[75vh] px-6 py-10 sm:px-8 lg:px-12"
        }
      >
        <Routes>
          <Route
            path="/"
            element={<Home profile={profile} />}
          />

          <Route
            path="/discover"
            element={<Discover profile={profile} />}
          />

          <Route
            path="/messages"
            element={<Messages />}
          />

          <Route
            path="/profile"
            element={
              <Profile
                profile={profile}
                onChange={updateProfile}
                saved={saved}
              />
            }
          />

          <Route
            path="/students/:id"
            element={<StudentProfile />}
          />

          <Route
            path="/sessions"
            element={<Sessions />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="*"
            element={<h1>Page not found</h1>}
          />
        </Routes>
      </main>

      {/* FOOTER */}
      <footer>
        SkillSwap • Built for students, by students.
      </footer>
    </>
  );
}