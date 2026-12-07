/**
 * Online mode: create a room (1v1, 4 or 8 guests) or join one with a code, wait in the lobby (empty seats get
 * computer guests), then play 1v1 tables through the bracket (8 → 4 → 2 → 1) in the same 3D room as story mode.
 */
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Copy, Users } from 'lucide-react';
import { tableAudio } from '../audio';
import type { useOnline } from './useOnline';
import { ROOM_SIZES, type RoomSize, type RoomView } from './protocol';

type OnlineApi = ReturnType<typeof useOnline>;
/**
 * Everything online that story mode does not have: finding or opening a room, the lobby, the room code,
 * and the banners between tables. The table itself is the story-mode HUD and scene (see useOnlineGame).
 */
export default function OnlineOverlay({ online, playerName, now, onExit }: { online: OnlineApi; playerName: string; now: number; onExit: () => void }) {
  const { view, status, error } = online;
  const [codeDraft, setCodeDraft] = useState('');
  const [size, setSize] = useState<RoomSize>(2);
  useEffect(() => { tableAudio.init(); }, []);
  // Server messages ("Wait for the deal.") fade on their own.
  useEffect(() => { if (!error) return; const id = setTimeout(online.clearError, 3500); return () => clearTimeout(id); }, [error]);
  const leave = () => { online.leave(); onExit(); };
  /** Back to the online start panel (find another match or open a room), keeping the guest's name. */
  const backToLobby = () => { online.leave(); setCodeDraft(''); };
  const table = view?.table ?? null;
  const out = view?.stage === 'playing' && (!table || table.phase === 'over');
  return <>
    {(!view || status === 'idle') && status !== 'queue' && <OnlineStart status={status} codeDraft={codeDraft} setCodeDraft={setCodeDraft} size={size} setSize={setSize} onCreate={() => online.create(size)} onJoin={() => online.join(codeDraft)} onFind={online.findMatch} onBack={leave} playerName={playerName}/>}
    {status === 'queue' && <div className="online-panel queue">
      <span className="small-label">FINDING GUESTS</span>
      <h2>{online.queue ? `${online.queue.players} waiting` : 'Joining the queue…'}</h2>
      <p className="queue-time">{online.queue ? `${Math.floor(Math.max(0, now - online.queue.since) / 1000)}s` : ''}</p>
      <p>When eight guests are waiting the game starts at once. With two or more, it starts after a short wait and computer guests take the empty seats.</p>
      {online.queue?.canStartAlone && <button className="primary-button sit-button" onClick={online.startNow}><span>Start with computer guests</span><ArrowRight size={18}/></button>}
      <button className="text-button" onClick={online.cancelQueue}><ArrowLeft size={14}/>Cancel</button>
    </div>}
    {view?.stage === 'lobby' && <OnlineLobby view={view} now={now} clockOffset={online.clockOffset} onStart={online.start} onSize={online.setSize} onLeave={leave}/>}
    {view && view.stage !== 'lobby' && <div className="online-code"><span className="rec-dot"/>LIVE · ROOM {view.code}{view.stage !== 'finished' && <button className="text-button" onClick={leave}><ArrowLeft size={12}/>Leave</button>}</div>}
    {out && view && (view.seats[view.you]?.alive
      ? <div className="online-banner">You survived this table. Waiting for the other tables…<Feeds view={view}/></div>
      : <div className="online-banner out"><span className="small-label">SIGNAL LOST</span><h2>You are out.</h2>
        <p>You are the audience now. The other tables play on without you.</p><Feeds view={view}/>
        <div className="online-banner-actions"><button className="primary-button" onClick={backToLobby}><span>Back to lobby</span><ArrowRight size={16}/></button>
          <button className="text-button" onClick={leave}><ArrowLeft size={14}/>Main menu</button></div></div>)}
    {view?.stage === 'finished' && <div className="online-banner finished"><span className="small-label">THE LAST GUEST</span><h2>{view.winner !== null ? view.seats[view.winner].name : '—'}</h2>
      <p>{view.winner === view.you ? 'The door opens for you. The audience has voted.' : 'The door opens. Not for you.'}</p>
      <div className="online-banner-actions"><button className="primary-button" onClick={backToLobby}><span>Play again</span><ArrowRight size={16}/></button>
        <button className="text-button" onClick={leave}><ArrowLeft size={14}/>Main menu</button></div></div>}
    {error && <div className="online-error" role="alert" onClick={online.clearError}>{error}</div>}
    {status === 'reconnecting' && <div className="online-error">Connection lost. Reconnecting…</div>}
    {view?.stage === 'lobby' && <button className="text-button online-leave" onClick={leave}><ArrowLeft size={14}/>Leave</button>}
  </>;
}

/** 1v1 is one table; four guests play two tables then a final; eight play the full three-room bracket. */
const SIZE_LABEL: Record<RoomSize, string> = { 2: '1v1', 4: '4 guests', 8: '8 guests' };
const SIZE_NOTE: Record<RoomSize, string> = {
  2: 'One table, one opponent, one revolver.',
  4: 'Two tables, then the survivors meet in a final.',
  8: 'Four tables, then two, then a final. Three rooms.',
};
function SizePicker({ value, onChange, minimum = 1, disabled }: { value: RoomSize; onChange: (size: RoomSize) => void; minimum?: number; disabled?: boolean }) {
  return <div className="size-picker" role="radiogroup" aria-label="Room size">
    {ROOM_SIZES.map(n => <button key={n} type="button" role="radio" aria-checked={value === n} className={value === n ? 'chosen' : ''}
      disabled={disabled || n < minimum} onClick={() => onChange(n)}>{SIZE_LABEL[n]}</button>)}
  </div>;
}

function OnlineStart({ status, codeDraft, setCodeDraft, size, setSize, onCreate, onJoin, onFind, onBack, playerName }: {
  status: string; codeDraft: string; setCodeDraft: (v: string) => void; size: RoomSize; setSize: (size: RoomSize) => void; onCreate: () => void; onJoin: () => void; onFind: () => void; onBack: () => void; playerName: string;
}) {
  const busy = status === 'connecting';
  return <div className="online-panel">
    <span className="small-label">ONLINE · 1V1 TO 8 GUESTS</span>
    <h2>Private table</h2>
    <p>Playing as <b>{playerName}</b>. Find a match with other guests, or open a private room and share its code.</p>
    <button className="primary-button sit-button" disabled={busy} onClick={onFind}><span>Find a match</span><ArrowRight size={18}/></button>
    <span className="small-label or-label">OR PLAY WITH FRIENDS</span>
    <SizePicker value={size} onChange={setSize} disabled={busy}/>
    <small className="size-note">{SIZE_NOTE[size]}</small>
    <button className="secondary-button" disabled={busy} onClick={onCreate}>{busy ? 'Opening…' : `Create ${SIZE_LABEL[size]} room`}</button>
    <form className="join-row" onSubmit={e => { e.preventDefault(); onJoin(); }}>
      <input aria-label="Room code" placeholder="CODE" maxLength={4} value={codeDraft} onChange={e => setCodeDraft(e.target.value.toUpperCase())} autoComplete="off" spellCheck={false}/>
      <button className="secondary-button" type="submit" disabled={busy || codeDraft.length < 4}>Join</button>
    </form>
    <button className="text-button" onClick={onBack}><ArrowLeft size={14}/>Back</button>
  </div>;
}

function OnlineLobby({ view, now, clockOffset, onStart, onSize, onLeave }: { view: RoomView; now: number; clockOffset: number; onStart: () => void; onSize: (size: RoomSize) => void; onLeave: () => void }) {
  const isHost = view.seats[view.you]?.host, humans = view.seats.filter(s => s.kind === 'human').length;
  const size = (ROOM_SIZES.includes(view.seats.length as RoomSize) ? view.seats.length : 8) as RoomSize;
  // A room can only shrink to the seats in use (the last taken seat decides).
  const lastTaken = view.seats.reduce((last, s, i) => (s.kind !== 'empty' ? i + 1 : last), 1);
  const autoIn = view.autoStartAt ? Math.max(0, Math.ceil((view.autoStartAt - clockOffset - now) / 1000)) : null;
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(view.code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {}); };
  return <div className="online-panel lobby">
    <span className="small-label">ROOM CODE</span>
    <button className="room-code" onClick={copy} aria-label={`Room code ${view.code}, copy`}>{view.code}<Copy size={16}/></button>
    <small>{copied ? 'Copied.' : 'Share this code. Friends choose Online 1v1 → Join.'}</small>
    {isHost && !view.autoStartAt ? <><SizePicker value={size} onChange={onSize} minimum={lastTaken}/><small className="size-note">{SIZE_NOTE[size]}</small></>
      : <small className="size-note">{SIZE_LABEL[size]} · {SIZE_NOTE[size]}</small>}
    <ol className={`seat-list seats-${size}`} aria-label="Seats">
      {view.seats.map((s, i) => { return <li key={i} className={`${s.kind} ${i === view.you ? 'you' : ''}`}>
        <span>{String(i + 1).padStart(2, '0')}</span><b>{s.kind === 'human' ? s.name : 'empty seat'}</b><small>{s.host ? 'HOST' : i === view.you ? 'YOU' : ''}</small></li>; })}
    </ol>
    <p className="lobby-note"><Users size={13}/> {humans} of {size} seated.{humans < size ? ' Empty seats are filled by computer guests when the game starts.' : ' Everyone is here.'}</p>
    {autoIn !== null ? <p className="lobby-note">Matched. The game starts when everyone is seated (at most {autoIn}s).</p>
      : isHost ? <button className="primary-button sit-button" onClick={onStart}><span>Start the game</span><ArrowRight size={18}/></button> : <p className="lobby-note">Waiting for the host to start…</p>}
    <button className="text-button" onClick={onLeave}><ArrowLeft size={14}/>Leave room</button>
  </div>;
}

function Feeds({ view }: { view: RoomView }) {
  if (!view.feeds.length) return null;
  return <ul className="online-feeds">{view.feeds.map(f => <li key={f.id}>TABLE {f.id + 1} · {view.seats[f.seats[0]].name} vs {view.seats[f.seats[1]].name} · {f.phase === 'over' ? 'NO SIGNAL' : f.phase === 'shooting' ? `${view.seats[f.shooter!]?.name} HOLDS THE REVOLVER` : f.phase.toUpperCase()}</li>)}</ul>;
}
