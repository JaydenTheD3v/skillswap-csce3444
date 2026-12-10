import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useResource from '../hooks/useResource';
import { listConversations, listMessages, listStudents, messagePageSize, sendMessage } from '../services/platform';

function MessageThread({ conversation, userId, peerName }) {
  const [messages, setMessages] = useState([]);
  const [ready, setReady] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const request = useRef(0);
  const id = conversation.id;

  async function reload() {
    const current = ++request.current;
    try {
      const latest = await listMessages(id);
      if (current !== request.current) return;
      setMessages(latest);
      setHasOlder(latest.length === messagePageSize);
      setError('');
    } catch (error) {
      if (current === request.current) setError(error.message);
    } finally {
      if (current === request.current) setReady(true);
    }
  }

  useEffect(() => {
    reload();
    return () => { request.current += 1; };
  }, [id]);

  async function loadOlder() {
    setBusy(true);
    setError('');
    try {
      const older = await listMessages(id, messages[0].id);
      setMessages([...older, ...messages]);
      setHasOlder(older.length === messagePageSize);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    setError('');
    setStatus('');
    try {
      await sendMessage(id, draft);
      setDraft('');
      setStatus('Message sent.');
      await reload();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card min-w-0 space-y-4" aria-label="Conversation">
      <h2>{peerName}</h2>
      <button type="button" disabled={!ready || busy} onClick={async () => {
        setBusy(true);
        await reload();
        setBusy(false);
      }}>Refresh messages</button>
      {!ready && <p role="status">Loading messages…</p>}
      {error && <p role="alert">{error}</p>}
      {ready && !error && messages.length === 0 && <p className="muted">Start the conversation with a message.</p>}
      {hasOlder && <button type="button" onClick={loadOlder} disabled={busy}>Load older messages</button>}
      <ol className="space-y-3" aria-label="Message history">
        {messages.map((message) => (
          <li key={message.id} className={message.sender_id === userId
            ? 'ml-auto max-w-full rounded-xl bg-emerald-100 p-3 sm:max-w-[85%]'
            : 'max-w-full rounded-xl bg-slate-100 p-3 sm:max-w-[85%]'}>
            <p className="text-sm font-semibold">{message.sender_id === userId ? 'You' : peerName}</p>
            <p className="whitespace-pre-wrap">{message.body}</p>
            <time className="text-xs" dateTime={message.created_at}>
              {new Date(message.created_at).toLocaleString()}
            </time>
          </li>
        ))}
      </ol>
      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          Message
          <textarea className="field" rows={3} maxLength={2000} required
            value={draft} disabled={busy} onChange={(event) => setDraft(event.target.value)} />
        </label>
        <button type="submit" disabled={busy || !ready || !draft.trim()}>Send message</button>
      </form>
      <p role="status">{status}</p>
    </section>
  );
}

export default function Messages({ userId }) {
  const [params, setParams] = useSearchParams();
  const [refresh, setRefresh] = useState(0);
  const conversations = useResource(listConversations, undefined, refresh, true);
  const students = useResource(listStudents);
  const selected = conversations.data?.find(({ id }) => id === params.get('conversation'));
  const names = new Map(students.data?.map(({ id, name }) => [id, name]));
  const peerName = (thread) => names.get(thread.member_a === userId ? thread.member_b : thread.member_a) ?? 'SkillSwap Student';

  return (
    <section>
      <span className="eyebrow">STAY CONNECTED</span>
      <h1>Messages</h1>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <section className="card self-start space-y-3">
          <h2>Conversations</h2>
          <Link className="back" to="/discover">Find a student</Link>
          <div><button type="button" disabled={conversations.loading}
            onClick={() => setRefresh(refresh + 1)}>Refresh conversations</button></div>
          {conversations.loading && <p role="status">Updating conversations…</p>}
          {conversations.error && <p role="alert">{conversations.error.message}</p>}
          {students.error && <p role="alert">Student names could not be loaded.</p>}
          {conversations.data?.length === 0 && <p className="muted">Open a student profile to start a conversation.</p>}
          <ul className="space-y-2">
            {conversations.data?.map((thread) => (
              <li key={thread.id}>
                <button type="button" aria-pressed={selected?.id === thread.id}
                  onClick={() => setParams({ conversation: thread.id })}>{peerName(thread)}</button>
              </li>
            ))}
          </ul>
        </section>
        {selected && <MessageThread key={selected.id} conversation={selected} userId={userId} peerName={peerName(selected)} />}
        {conversations.data?.length > 0 && !selected && <p className="muted">Choose a conversation to read and send messages.</p>}
      </div>
    </section>
  );
}
