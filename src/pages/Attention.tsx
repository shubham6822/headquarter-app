import { useState } from 'react';
import Gmail from '@thesvg/react/gmail';
import { ArrowLeft, Bot, Check, CircleAlert, Mail, MessageCircle, MessageSquare, Package, RefreshCw, X } from '../components/icons';
import { Avatar, PlatformIcon, Tag, useToast } from '../components/ui';
import type { Platform } from '../lib/api';

/** Everything the agent couldn't settle alone, from messages, comments and email, in one queue. */

type Source = 'message' | 'comment' | 'email' | 'followup';
type Urgency = 'urgent' | 'today' | 'later';
type Line = { from: 'customer' | 'agent'; text: string; at: string };
type Case = {
  id: string;
  name: string;
  platform: Platform | 'EMAIL';
  source: Source;
  urgency: Urgency;
  mood: '😡' | '😟' | '🤔';
  summary: string;
  wants: string;
  why: string;
  where: string;
  at: string;
  order?: { id: string; item: string; amount: string; status: string };
  thread: Line[];
  options: string[];
  draft: string;
  customer: { since: string; orders: number; spent: string; note?: string };
  done?: string;
};

export const CASES: Case[] = [
  {
    id: 'f1', name: 'Ankita Patel', platform: 'INSTAGRAM', source: 'followup', urgency: 'urgent', mood: '😟', at: '9:00 am',
    summary: 'Still unhappy after the swap: replacement is the wrong size',
    wants: 'The right size, quickly',
    why: 'Second problem on the same order. The agent stopped the follow-up for you to decide.',
    where: 'Follow-up · started from a comment on 19 Dec',
    order: { id: '#1021', item: 'Maroon kurta (M)', amount: '₹1,450', status: 'Replacement delivered 21 Dec' },
    thread: [
      { from: 'customer', text: 'Received the wrong colour, I ordered maroon not red!', at: '19 Dec' },
      { from: 'agent', text: 'So sorry! We’ve shipped the maroon one free of cost. Pickup for the red one is booked.', at: '20 Dec' },
      { from: 'agent', text: 'Hi Ankita, did the maroon kurta reach you safely? Hope you love it!', at: '22 Dec, 9:00 am' },
      { from: 'customer', text: 'It came but it’s M, I ordered L 😞 This is the second time.', at: '22 Dec, 9:14 am' },
    ],
    options: ['Send L by express, free', 'Refund ₹1,450', 'Swap + 15% off next order'],
    draft: "Ankita, we're truly sorry, two mistakes on one order isn't okay. We're sending the L by express today at no cost, and you can keep the M as a little sorry from us.",
    customer: { since: 'Aug 2025', orders: 6, spent: '₹8,900', note: 'Loyal customer. Worth going the extra mile' },
  },
  {
    id: 'a1', name: 'Neha Kapoor', platform: 'INSTAGRAM', source: 'comment', urgency: 'urgent', mood: '😡', at: '11:42 pm',
    summary: 'Order is 10 days late and her DMs went unanswered',
    wants: 'Her parcel, and an answer',
    why: 'Public comment with an angry tone. 14 people have liked it.',
    where: 'Comment on “Festive sale: 20% off”',
    order: { id: '#1038', item: 'Blue block-print kurta', amount: '₹1,450', status: 'Stuck at courier hub since 14 Dec' },
    thread: [{ from: 'customer', text: 'Ordered 10 days ago and still nothing. No replies on DM either. Very disappointed 😡', at: '11:42 pm' }],
    options: ['Send tracking by DM', 'Offer free express reship', 'Refund ₹1,450'],
    draft: "Hi Neha, we're really sorry, this isn't the experience we want for you. We've chased the courier and sent the details to your DMs just now. We'll keep you posted until it reaches you 💛",
    customer: { since: 'Mar 2025', orders: 4, spent: '₹6,200', note: 'Usually leaves 5-star reviews' },
  },
  {
    id: 'a2', name: 'Sanjay Verma', platform: 'WHATSAPP', source: 'message', urgency: 'urgent', mood: '😡', at: '6:10 pm',
    summary: 'Parcel arrived damaged and he wants a refund',
    wants: 'Full refund',
    why: 'Refunds always need your approval.',
    where: 'WhatsApp chat',
    order: { id: '#1042', item: 'Cotton bedsheet set', amount: '₹2,100', status: 'Delivered 19 Dec' },
    thread: [
      { from: 'customer', text: 'My order #1042 arrived damaged. Box was torn and the sheet has a stain.', at: '6:10 pm' },
      { from: 'agent', text: "I'm so sorry, Sanjay. Could you send a photo so we can sort this quickly?", at: '6:10 pm' },
      { from: 'customer', text: '📷 Photo sent. I want my money back, not a replacement.', at: '6:14 pm' },
    ],
    options: ['Refund ₹2,100', 'Offer replacement', 'Refund + 10% off next order'],
    draft: "Thanks for the photo, Sanjay, and sorry again. We've started your full refund of ₹2,100. It'll reach your account in 3–5 working days. No need to return the item.",
    customer: { since: 'Nov 2026', orders: 1, spent: '₹2,100' },
  },
  {
    id: 'a3', name: 'Kavya Iyer', platform: 'EMAIL', source: 'email', urgency: 'today', mood: '😟', at: '8:55 pm',
    summary: 'Charged twice for one order',
    wants: 'The extra ₹890 back',
    why: 'Payment problem. The agent cannot see bank records.',
    where: 'Email: “Double charge on my order”',
    order: { id: '#1047', item: 'Silver jhumkas', amount: '₹890', status: 'Paid · Packed' },
    thread: [
      { from: 'customer', text: 'Hello, I was charged ₹890 twice on my card for order #1047. Screenshot attached. Please refund the extra amount.\n\nRegards,\nKavya', at: '8:55 pm' },
    ],
    options: ['Refund duplicate ₹890', 'Ask for bank statement'],
    draft: "Dear Kavya,\n\nThank you for letting us know, and sorry for the trouble. We've confirmed the duplicate payment and refunded ₹890 today. Your order ships tomorrow as planned.\n\nWarm regards,\nAsha Traders",
    customer: { since: 'Jun 2026', orders: 3, spent: '₹3,400' },
  },
  {
    id: 'a4', name: 'Priya Nair', platform: 'WHATSAPP', source: 'message', urgency: 'today', mood: '🤔', at: '10:05 am',
    summary: 'Wants 3 kurtas at ₹1,200 each, delivered by Friday',
    wants: 'A bulk discount and a delivery promise',
    why: 'Discounts need your approval.',
    where: 'WhatsApp chat',
    thread: [
      { from: 'customer', text: 'Hi! Is the blue block-print kurta available in L?', at: '10:02' },
      { from: 'agent', text: 'Yes! It’s in stock in L at ₹1,450. Want the payment link?', at: '10:02' },
      { from: 'customer', text: 'Can you do ₹1,200 if I buy three? Need it by Friday, Jaipur to Pune', at: '10:05' },
    ],
    options: ['Offer ₹1,300 each', 'Accept ₹1,200', 'Keep full price'],
    draft: 'Hi Priya! For three we can do ₹1,300 each. Order today and it ships tomorrow, reaching Pune by Friday. Shall I send the payment link?',
    customer: { since: 'New customer', orders: 0, spent: '₹0' },
  },
  {
    id: 'a5', name: 'Rohit Mehta', platform: 'FACEBOOK', source: 'comment', urgency: 'later', mood: '🤔', at: '8:30 pm',
    summary: 'Asks publicly if the page is a scam',
    wants: 'Proof that the shop is real',
    why: 'Trust question in public. Worth a calm, human answer.',
    where: 'Comment on “Behind the scenes at our shop”',
    thread: [{ from: 'customer', text: 'Is this a scam page? Heard bad things about online shops like this.', at: '8:30 pm' }],
    options: ['Share reviews', 'Share GST details'],
    draft: "Fair question, Rohit! We're a real shop in Jaipur, packing every order by hand. Happy to share customer reviews or our GST details. Just message us.",
    customer: { since: 'Not a customer', orders: 0, spent: '₹0' },
  },
];

const GROUPS: { key: Urgency; label: string }[] = [
  { key: 'urgent', label: 'Urgent' },
  { key: 'today', label: 'Today' },
  { key: 'later', label: 'Can wait' },
];
const SOURCES: { key: Source | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'message', label: 'Messages' },
  { key: 'comment', label: 'Comments' },
  { key: 'email', label: 'Email' },
  { key: 'followup', label: 'Follow-ups' },
];
const SOURCE_ICON = { message: MessageCircle, comment: MessageSquare, email: Mail, followup: RefreshCw };
const REPLY_NOTE: Record<Source, string> = {
  comment: 'Posts publicly under the comment. Everyone can see it',
  message: 'Sends privately in the chat',
  email: 'Sends as an email reply from your support address',
  followup: 'Sends in the same place the follow-up is happening',
};
const NOTE_IDEAS = ['Be extra apologetic', 'Never offer more than 10% off', 'Call me if they reply angry', 'Offer refund if not fixed by Friday'];

export function CaseChannel({ c, size = 16 }: { c: Case; size?: number }) {
  return c.platform === 'EMAIL' ? <Gmail width={size} height={size} aria-label="Email" /> : <PlatformIcon platform={c.platform} size={size} />;
}

export function AttentionPage() {
  const toast = useToast();
  const [cases, setCases] = useState(CASES);
  const [src, setSrc] = useState<Source | 'all'>('all');
  const [showDone, setShowDone] = useState(false);
  const [activeId, setActiveId] = useState(CASES[0].id);
  const [detail, setDetail] = useState(false); // phones: queue or case, one at a time
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [follow, setFollow] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteOpen, setNoteOpen] = useState<Record<string, boolean>>({});

  const open = cases.filter((c) => !c.done && (src === 'all' || c.source === src));
  const done = cases.filter((c) => c.done);
  const active = cases.find((c) => c.id === activeId) ?? open[0];
  const note = active ? notes[active.id] ?? '' : '';
  const text = active ? drafts[active.id] ?? active.draft : '';
  const edited = active && drafts[active.id] !== undefined && drafts[active.id] !== active.draft;

  function close(c: Case, outcome: string, msg: string) {
    setCases((cs) => cs.map((x) => (x.id === c.id ? { ...x, done: outcome } : x)));
    const next = open.find((x) => x.id !== c.id);
    if (next) setActiveId(next.id);
    toast(msg);
  }

  const SrcIcon = active ? SOURCE_ICON[active.source] : null;

  return (
    <div className={`att${detail ? ' show-detail' : ''}`}>
      {/* ---------- queue ---------- */}
      <section className="att-queue">
        <div className="att-head">
          <h3>Needs you</h3>
          <Tag tone="warn">{cases.filter((c) => !c.done).length} open</Tag>
        </div>
        <p className="muted att-lead">The agent handled 118 chats today. These ones need a person.</p>
        <div className="att-filters">
          {SOURCES.map((s) => (
            <button key={s.key} className={`chip sm${src === s.key ? ' on' : ''}`} onClick={() => setSrc(s.key)}>
              {s.label}
            </button>
          ))}
        </div>

        {GROUPS.map((g) => {
          const rows = open.filter((c) => c.urgency === g.key);
          if (!rows.length) return null;
          return (
            <div key={g.key}>
              <div className={`att-group ${g.key}`}>{g.label} · {rows.length}</div>
              {rows.map((c) => {
                const Icon = SOURCE_ICON[c.source];
                return (
                  <button key={c.id} className={`att-row${c.id === active?.id ? ' active' : ''}`} onClick={() => { setActiveId(c.id); setDetail(true); }}>
                    <span className="ib-av">
                      <Avatar name={c.name} size={36} />
                      <span className="ib-badge"><CaseChannel c={c} size={14} /></span>
                    </span>
                    <span className="ib-txt">
                      <span className="att-top"><b>{c.name}</b><small>{c.at}</small></span>
                      <small className="att-sum">{c.summary}</small>
                      <span className="att-src"><Icon /> {c.source === 'followup' ? 'follow-up' : c.source}{c.order ? ` · ${c.order.id}` : ''}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
        {!open.length && <div className="att-empty"><Check /> All clear. Nothing needs you right now.</div>}

        <button className="linkbtn att-donebtn" onClick={() => setShowDone(!showDone)}>
          {showDone ? 'Hide' : 'Show'} resolved ({done.length})
        </button>
        {showDone && done.map((c) => (
          <button key={c.id} className={`att-row resolved${c.id === active?.id ? ' active' : ''}`} onClick={() => { setActiveId(c.id); setDetail(true); }}>
            <Avatar name={c.name} size={28} />
            <span className="ib-txt"><b>{c.name}</b><small>{c.done}</small></span>
          </button>
        ))}
      </section>

      {/* ---------- case ---------- */}
      {active ? (
        <section className="att-case">
          <div className="att-scroll">
            <button type="button" className="btn ghost sm m-back" onClick={() => setDetail(false)}><ArrowLeft /> Back</button>
            <span className="att-where">{SrcIcon && <SrcIcon />} {active.where} · {active.at}</span>
            <h2>{active.mood} {active.summary}</h2>

            <div className="att-strip">
              <span className="att-who">
                <Avatar name={active.name} size={28} />
                <b>{active.name}</b>
                <CaseChannel c={active} size={14} />
              </span>
              <span>Since {active.customer.since}</span>
              <span>{active.customer.orders} orders</span>
              <span>{active.customer.spent} spent</span>
              {active.order && (
                <span className="att-pill">
                  <Package /> {active.order.id} · {active.order.item} · {active.order.amount}
                  <em>{active.order.status}</em>
                </span>
              )}
            </div>

            <div className="att-brief">
              <p><small>They want</small>{active.wants}</p>
              <p><small>Why it's here</small>{active.why}</p>
              {active.customer.note && <p><small>Good to know</small>{active.customer.note}</p>}
              {active.source === 'followup' && <Tag tone="warn">Came back from a follow-up</Tag>}
            </div>

            <div className={`att-thread ${active.source}`}>
              {active.source === 'email' && <div className="att-subject">{active.where.replace('Email: ', '')}</div>}
              {active.thread.map((l, i) => (
                <div key={i} className={`att-line ${l.from}`}>
                  <small>{l.from === 'agent' ? 'AI agent' : active.name} · {l.at}</small>
                  <p>{l.text}</p>
                </div>
              ))}
            </div>
          </div>

          {active.done ? (
            <div className="att-dock att-closed">
              <Check /> <span>{active.done}</span>
              <button className="btn sm" onClick={() => setCases(cases.map((x) => (x.id === active.id ? { ...x, done: undefined } : x)))}>
                Reopen
              </button>
            </div>
          ) : (
            <div className="att-dock">
              <div className="att-opts">
                <span className="att-label">Decide</span>
                {active.options.map((o) => (
                  <button key={o} className={`chip${picked[active.id] === o ? ' on' : ''}`} onClick={() => setPicked({ ...picked, [active.id]: o })}>
                    {o}
                  </button>
                ))}
              </div>
              <textarea rows={3} value={text} onChange={(e) => setDrafts({ ...drafts, [active.id]: e.target.value })} aria-label="Reply" />
              <div className="att-note">
                {active.source === 'comment' && <CircleAlert />} {REPLY_NOTE[active.source]}
                {edited && <button className="linkbtn" onClick={() => { const { [active.id]: _, ...r } = drafts; setDrafts(r); }}>Use agent's draft</button>}
              </div>

              {noteOpen[active.id] || note ? (
                <div className="att-agentnote">
                  <label htmlFor="agent-note"><Bot /> Note for the agent <small>· only the agent sees this</small></label>
                  <textarea
                    id="agent-note"
                    rows={2}
                    autoFocus
                    placeholder="e.g. If the new size doesn't arrive by Friday, refund in full and tell me."
                    value={note}
                    onChange={(e) => setNotes({ ...notes, [active.id]: e.target.value })}
                  />
                  <div className="att-opts">
                    {NOTE_IDEAS.map((n) => (
                      <button key={n} className="chip sm" onClick={() => setNotes({ ...notes, [active.id]: note ? `${note} ${n}.` : `${n}.` })}>
                        + {n}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="att-actions">
                {!(noteOpen[active.id] || note) && (
                  <button className="btn ghost sm" onClick={() => setNoteOpen({ ...noteOpen, [active.id]: true })}>
                    <Bot /> Tell the agent how to handle it
                  </button>
                )}
                <label className="att-follow">
                  <input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} />
                  Follow up until happy
                </label>
                <button className="btn" onClick={() => close(active, 'Dismissed, no reply sent', 'Dismissed. Nothing was sent')}>
                  <X /> Dismiss
                </button>
                <button
                  className="btn primary"
                  disabled={!text.trim()}
                  onClick={() =>
                    close(
                      active,
                      `${picked[active.id] ?? 'Replied'}${follow ? ' · following up' : ''}${note.trim() ? ' · agent briefed' : ''}`,
                      note.trim() ? `Sent. The agent has your note and will follow up` : follow ? `Sent. The agent will follow up with ${active.name.split(' ')[0]}` : 'Reply sent',
                    )
                  }
                >
                  <Check /> {edited ? 'Send my reply' : 'Approve & send'}
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="att-case att-empty">Pick something from the list.</section>
      )}
    </div>
  );
}
