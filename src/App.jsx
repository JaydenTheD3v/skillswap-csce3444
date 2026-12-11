import { useState, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { configurationError, supabase } from './lib/supabase';
import { getProfile } from './services/platform';
import useResource from './hooks/useResource';
import NavBar from './components/NavBar';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Messages from './pages/Messages';
import Profile from './pages/Profile';
import StudentProfile from './pages/StudentProfile';
import Sessions from './pages/Sessions';
import Login from './pages/Login';
import Register from './pages/Register';

function Protected({ user, loading, error }) {
  const location = useLocation();
  if (loading) return <p role="status">Checking your sign-in…</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  return <Outlet />;
}

function AccountProfile({ user, discover = false }) {
  const { data, loading, error } = useResource(getProfile, user.id);
  if (loading) return <p role="status">Loading your profile…</p>;
  if (error) return <p role="alert">Unable to load your profile. {error.message}</p>;
  const profile = data ?? {
    id: user.id, name: user.user_metadata?.name || 'SkillSwap Student',
    major: user.user_metadata?.major || '', bio: user.user_metadata?.bio || '',
    availability: '', skills: [], wanted: [],
  };
  return discover ? <Discover profile={profile} /> : <Profile initialProfile={profile} />;
}

export default function App() {
  const [auth, setAuth] = useState({ user: null, loading: Boolean(supabase), error: supabase ? "" : configurationError });
  const location = useLocation();
  const fullWidth = ['/', '/login', '/register'].includes(location.pathname);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let receivedEvent = false;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === 'INITIAL_SESSION') return;
      receivedEvent = true;
      setAuth({ user: session?.user ?? null, loading: false, error: '' });
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (active && !receivedEvent) {
        setAuth({ user: data?.session?.user ?? null, loading: false, error: error?.message ?? '' });
      }
    }, (error) => {
      if (active && !receivedEvent) setAuth({ user: null, loading: false, error: error.message });
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const { user, loading, error } = auth;
  const returnTo = location.state?.from;
  const destination = typeof returnTo === 'string' && /^\/(?!\/)/.test(returnTo) ? returnTo : '/profile';

  return (
    <>
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById("main-content")?.focus();
      }}>Skip to main content</a>
      <NavBar user={user} authLoading={loading} />
      <main id="main-content" tabIndex={-1} className={fullWidth
        ? 'w-full min-h-[75vh]'
        : 'mx-auto w-full max-w-7xl min-h-[75vh] px-6 py-10 sm:px-8 lg:px-12'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={user ? <Navigate to={destination} replace /> : <Login setupError={error} />} />
          <Route path="/register" element={user ? <Navigate to={destination} replace /> : <Register setupError={error} />} />
          <Route element={<Protected key={user?.id ?? "guest"} {...auth} />}>
            <Route path="/discover" element={user && <AccountProfile user={user} discover />} />
            <Route path="/profile" element={user && <AccountProfile user={user} />} />
            <Route path="/students/:id" element={user && <StudentProfile userId={user.id} />} />
            <Route path="/sessions" element={user && <Sessions userId={user.id} />} />
            <Route path="/messages" element={user && <Messages userId={user.id} />} />
          </Route>
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
      <footer>SkillSwap • Built for students, by students.</footer>
    </>
  );
}
