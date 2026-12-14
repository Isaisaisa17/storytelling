import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Action, Credentials, ErrorCode, ServerMessage, Snapshot } from '../shared/protocol';
import { detectLanguage, dictionaries, interpolate, type Language } from '../shared/i18n';
import { JoinRoomForm } from './components/JoinRoomForm';
import { RoomHeader } from './components/RoomHeader';
import { VotingPanel } from './components/VotingPanel';
import { ParticipantList } from './components/ParticipantList';
import './style.css';

const storage = {
  get(key: string) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* Private browsing can disable storage. */ } },
  remove(key: string) { try { localStorage.removeItem(key); } catch { /* Keep working in memory. */ } },
};
function savedCredentials(): Credentials | null {
  try {
    const requested = new URLSearchParams(location.search).get('room');
    const active = JSON.parse(storage.get('storytelling.membership') || 'null');
    const c = requested ? JSON.parse(storage.get(`storytelling.membership.${requested}`) || 'null') || (active?.room === requested ? active : null) : active;
    return c && typeof c.room === 'string' && typeof c.participantId === 'string' && typeof c.token === 'string' ? c : null;
  } catch { return null; }
}
function App() {
  const [language, setLanguage] = useState<Language>(() => detectLanguage(storage.get('storytelling.language'), navigator.languages || [navigator.language]));
  const t = dictionaries[language];
  const [state, setState] = useState<Snapshot | null>(null);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [ready, setReady] = useState(false);
  const [nickname, setNickname] = useState('');
  const [joinAsViewer, setJoinAsViewer] = useState(false);
  const [room, setRoom] = useState(new URLSearchParams(location.search).get('room') || '');
  const [error, setError] = useState<ErrorCode | 'removed' | null>(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyLink, setCopyLink] = useState('');
  const [confirmation, setConfirmation] = useState<{ text: 'leaveConfirm' | 'resetConfirm' | 'removeConfirm'; name?: string; action: Action } | null>(null);
  const socket = useRef<WebSocket | null>(null);
  const credentials = useRef<Credentials | null>(savedCredentials());
  const dialog = useRef<HTMLDialogElement>(null);

  function forgetMembership() {
    if (credentials.current) storage.remove(`storytelling.membership.${credentials.current.room}`);
    credentials.current = null;
    storage.remove('storytelling.membership');
  }

  useEffect(() => { document.documentElement.lang = language; storage.set('storytelling.language', language); }, [language]);
  useEffect(() => {
    let disposed = false;
    let retry: ReturnType<typeof setTimeout>;
    let attempts = 0;
    function connect() {
      if (disposed) return;
      const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
      socket.current = ws;
      ws.onopen = () => {
        if (disposed) { ws.close(); return; }
        attempts = 0; setStatus('connected');
        if (credentials.current) ws.send(JSON.stringify({ type: 'resume', ...credentials.current }));
        else setReady(true);
      };
      ws.onmessage = event => {
        const message = JSON.parse(event.data) as ServerMessage;
        if (message.type === 'welcome') {
          credentials.current = message.credentials;
          storage.set('storytelling.membership', JSON.stringify(message.credentials));
          storage.set(`storytelling.membership.${message.credentials.room}`, JSON.stringify(message.credentials));
          const url = new URL(location.href); url.searchParams.set('room', message.credentials.room);
          history.replaceState(null, '', url); setRoom(message.credentials.room); setError(null);
        } else if (message.type === 'state') {
          setState(message.state); setReady(true); setPending(false);
        } else if (message.type === 'error') {
          setError(message.code); setPending(false); setReady(true);
          if (message.code === 'NOT_MEMBER') {
            forgetMembership(); setState(null);
          }
        } else {
          forgetMembership(); setState(null); setPending(false); setReady(true);
          setConfirmation(null); setError(message.type === 'removed' ? 'removed' : null);
          const url = new URL(location.href); url.searchParams.delete('room'); history.replaceState(null, '', url);
        }
      };
      ws.onclose = () => {
        if (disposed) return;
        setStatus('disconnected'); setReady(false); setPending(false);
        retry = setTimeout(connect, Math.min(500 * 2 ** attempts++, 8000));
      };
      ws.onerror = () => ws.close();
    }
    connect();
    return () => { disposed = true; clearTimeout(retry); socket.current?.close(); };
  }, []);
  useEffect(() => {
    if (confirmation && !dialog.current?.open) dialog.current?.showModal();
    if (!confirmation && dialog.current?.open) dialog.current.close();
  }, [confirmation]);
  function send(action: Action) {
    if (!ready || socket.current?.readyState !== WebSocket.OPEN) return;
    setPending(true); setError(null); socket.current.send(JSON.stringify(action));
  }
  async function copyInvite() {
    const url = new URL(location.href); url.search = ''; url.searchParams.set('room', state!.room); url.hash = '';
    try { await navigator.clipboard.writeText(url.href); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { setCopyLink(url.href); }
  }
  const disabled = !ready || pending;
  const self = state?.participants.find(p => p.id === state.selfId);
  const isViewer = self?.role === 'viewer';

  return <>
    <header className="site-header">
      <div className="brand"><span className="brand-icon" aria-hidden="true">s<span>✳</span></span><span>Storytelling</span></div>
      <label className="language"><span className="sr-only">{t.language}</span><select aria-label={t.language} value={language} onChange={e => setLanguage(e.target.value as Language)}><option value="en">English</option><option value="de">Deutsch</option></select></label>
    </header>
    <main>
      <div className={`connection ${status}`} role="status"><span aria-hidden="true" />{t[status]}</div>
      {error && <div className="notice" role="alert">{error === 'removed' ? t.removed : t.errors[error]}</div>}
      {!state ? <div className="landing">
        <section className="introduction">
          <p className="eyebrow">{t.planningPoker}</p><h1>{t.intro}</h1>
          <div className="illustration" aria-hidden="true"><span className="decor-card first">3<small>✳</small></span><span className="decor-card second">5<small>✳</small></span><span className="decor-card third">8<small>✳</small></span></div>
        </section>
        <JoinRoomForm
          language={language}
          nickname={nickname}
          room={room}
          joinAsViewer={joinAsViewer}
          ready={ready}
          disabled={disabled}
          onNicknameChange={setNickname}
          onRoomChange={setRoom}
          onViewerChange={setJoinAsViewer}
          onJoin={() => send({
            type: 'join',
            room: room.trim().toLowerCase(),
            nickname,
            role: joinAsViewer ? 'viewer' : 'participant',
          })}
          onCreate={() => send({ type: 'create', nickname })}
        />
      </div> : <>
        <RoomHeader
          language={language}
          roomName={state.room}
          isViewer={isViewer}
          ready={ready}
          disabled={disabled}
          copied={copied}
          onCopyInvite={copyInvite}
          onLeave={() => setConfirmation({ text: 'leaveConfirm', action: { type: 'leave' } })}
        />
        {copyLink && <div className="notice"><label htmlFor="invite">{t.copyFailed}</label><input id="invite" value={copyLink} readOnly onFocus={e => e.target.select()} /></div>}
        <div className="room-layout">
          <VotingPanel
            language={language}
            state={state}
            disabled={disabled}
            onVote={card => send({ type: 'vote', roundId: state.roundId, vote: card })}
            onReveal={() => send({ type: 'reveal', roundId: state.roundId })}
            onNewRound={() => setConfirmation({
              text: 'resetConfirm',
              action: { type: 'reset', roundId: state.roundId },
            })}
          />
          <ParticipantList
            language={language}
            participants={state.participants}
            selfId={state.selfId}
            isViewer={isViewer}
            disabled={disabled}
            onRemove={participant => setConfirmation({
              text: 'removeConfirm',
              name: participant.nickname,
              action: { type: 'remove', participantId: participant.id },
            })}
          />
        </div>
      </>}
    </main>
    <dialog ref={dialog} aria-labelledby="confirmation-title" onCancel={() => setConfirmation(null)} onClose={() => setConfirmation(null)}><h2 id="confirmation-title">{t.confirmation}</h2><p>{confirmation && interpolate(t[confirmation.text], { name: confirmation.name || '' })}</p><div className="dialog-actions"><button autoFocus className="secondary" onClick={() => setConfirmation(null)}>{t.cancel}</button><button className="primary" disabled={disabled} onClick={() => { if (confirmation) send(confirmation.action); setConfirmation(null); }}>{t.confirm}</button></div></dialog>
  </>;
}
createRoot(document.getElementById('root')!).render(<App />);
