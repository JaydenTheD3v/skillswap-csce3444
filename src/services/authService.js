import { requireSupabase } from '../lib/supabase';

export async function signUp(email, password, name, major, bio) {
  const { data, error } = await requireSupabase().auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { name: name.trim(), major: major.trim(), bio: bio.trim() },
      emailRedirectTo: new URL('/profile', window.location.origin).href,
    },
  });
  if (error) throw error;
  return data;
}

export async function signIn(email, password) {
  const { data, error } = await requireSupabase().auth.signInWithPassword({
    email: email.trim(), password,
  });
  if (error) throw error;
  return data.user;
}

export async function signOut() {
  const { error } = await requireSupabase().auth.signOut({ scope: 'local' });
  if (error) throw error;
}
