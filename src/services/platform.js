import { requireSupabase } from '../lib/supabase';
export const messagePageSize = 50;

const fields = 'id,name,major,bio,availability,skills,wanted';
const db = requireSupabase;

async function result(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function normalizeProfile(profile) {
  return profile && {
    ...profile,
    name: profile.name?.trim() || 'SkillSwap Student',
    skills: profile.skills ?? [],
    wanted: profile.wanted ?? [],
  };
}

export async function getProfile(id) {
  return normalizeProfile(await result(db().from('profiles').select(fields).eq('id', id).maybeSingle()));
}

export async function listStudents() {
  const students = [];
  const pageSize = 100;
  for (let offset = 0; ; offset += pageSize) {
    const page = await result(db().from('profiles').select(fields).order('id').range(offset, offset + pageSize - 1));
    students.push(...page.map(normalizeProfile));
    if (page.length < pageSize) return students;
  }
}

export async function saveProfile(id, draft) {
  const { name, major, bio, availability, skills, wanted } = draft;
  return normalizeProfile(await result(db().from('profiles')
    .upsert({ id, name: name.trim(), major: major.trim(), bio: bio.trim(), availability: availability.trim(), skills, wanted })
    .select(fields).single()));
}

export async function listSessions(userId) {
  const [sessions, memberships] = await Promise.all([
    result(db().from('study_sessions').select('*').is('cancelled_at', null)
      .gt('starts_at', new Date().toISOString()).order('starts_at')),
    result(db().from('study_session_members').select('session_id').eq('student_id', userId)),
  ]);
  return { sessions, joinedIds: memberships.map((row) => row.session_id) };
}

export function createSession(session) {
  return result(db().from('study_sessions').insert(session));
}

export function changeSession(sessionId, action) {
  return result(db().rpc('change_study_session', { target_id: sessionId, action }));
}

export function startConversation(peerId) {
  return result(db().rpc('open_skill_conversation', { peer_id: peerId }));
}

export function listConversations() {
  return result(db().from('skill_conversations').select('id,member_a,member_b').order('created_at', { ascending: false }));
}

export function listMessages(conversationId, before) {
  let query = db().from('skill_messages').select('id,sender_id,body,created_at')
    .eq('conversation_id', conversationId).order('id', { ascending: false }).limit(messagePageSize);
  if (before != null) query = query.lt('id', before);
  return result(query).then((messages) => messages.reverse());
}

export function sendMessage(conversationId, body) {
  return result(db().from('skill_messages').insert({ conversation_id: conversationId, body: body.trim() }));
}
