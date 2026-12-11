export function parseSession(form, now = Date.now()) {
  const title = form.title.trim();
  const skill = form.skill.trim();
  const location = form.location.trim();
  const startsAt = new Date(`${form.date}T${form.time}`);
  if (!title || !skill || !location) throw new Error('Enter the title, skill, and meeting details.');
  if (!Number.isFinite(startsAt.getTime()) || startsAt.getTime() <= now) {
    throw new Error('Choose a future date and time.');
  }
  if (form.mode === 'virtual' && !meetingLink(location)) throw new Error('Enter a valid HTTPS meeting link.');
  if (!['virtual', 'in_person'].includes(form.mode)) throw new Error('Choose a session format.');
  return {
    title, skill, location: form.mode === 'virtual' ? meetingLink(location) : location,
    mode: form.mode, starts_at: startsAt.toISOString(), description: form.description.trim(),
  };
}

export function meetingLink(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
