import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, CircleAlert, CircleCheck } from '../components/icons';
import { Avatar, PlatformIcon, Tag, useToast } from '../components/ui';
import type { Platform } from '../lib/api';

type Msg = { id: string; from: 'customer' | 'agent' | 'human'; text: string; at: string };
type Convo = {
  id: string;
  name: string;
  platform: Platform;
  needsHuman: boolean;
  unread: number;
  messages: Msg[];
};

const m = (id: string, from: Msg['from'], text: string, at: string): Msg => ({ id, from, text, at });

const SEED: Convo[] = [
  {
    id: 'c1', name: 'Priya Nair', platform: 'WHATSAPP', needsHuman: true, unread: 2,
    messages: [
      m('1', 'customer', 'Hi! Is the blue block-print kurta available in L?', '10:02'),
      m('2', 'agent', 'Hi Priya! Yes, the blue block-print kurta is in stock in L at ₹1,450. Want me to share the payment link?', '10:02'),
      m('3', 'customer', 'Can you do ₹1,200 if I buy three?', '10:05'),
      m('4', 'customer', 'Also need it by Friday, Jaipur to Pune', '10:05'),
    ],
  },
  {
    id: 'c2', name: 'rahul.styles', platform: 'INSTAGRAM', needsHuman: false, unread: 0,
    messages: [
      m('1', 'customer', 'Do you ship to Bangalore?', '09:40'),
      m('2', 'agent', 'We do! Delivery to Bangalore takes 3–5 working days and shipping is free over ₹999.', '09:40'),
      m('3', 'customer', 'Perfect, thanks 🙌', '09:41'),
    ],
  },
  {
    id: 'c3', name: 'Meera Joshi', platform: 'FACEBOOK', needsHuman: false, unread: 1,
    messages: [
      m('1', 'customer', 'What are your shop timings?', 'Yesterday'),
      m('2', 'agent', 'We are open Mon–Sat, 10am to 7pm. Online orders are open 24/7!', 'Yesterday'),
      m('3', 'customer', 'Do you have a showroom in Jaipur?', 'Yesterday'),
    ],
  },
  {
    id: 'c4', name: 'Sanjay Verma', platform: 'WHATSAPP', needsHuman: true, unread: 1,
    messages: [
      m('1', 'customer', 'My order #1042 arrived damaged. I want a refund.', 'Yesterday'),
      m('2', 'agent', "I'm so sorry about that, Sanjay. I've flagged this for our team and someone will be in touch shortly.", 'Yesterday'),
    ],
  },
];

const SUGGESTIONS: Record<string, string> = {
  c1: "Hi Priya! For 3 kurtas we can offer ₹1,300 each. If you order today, it ships tomorrow and should reach Pune by Friday. Shall I send the payment link?",
  c2: "Glad we could help! Let us know if you need anything else.",
  c3: "We're an online-first shop based in Jaipur, with a small studio you can visit by appointment. Want me to share the address?",
  c4: "I'm really sorry, Sanjay. Could you share a photo of the damaged item? We'll send a replacement or refund within 2 working days.",
};

const FILTERS = ['All', 'Needs you', 'Agent handled'] as const;

export function InboxPage() {
  const toast = useToast();
  const [convos, setConvos] = useState(SEED);
  const [activeId, setActiveId] = useState('c1');
  const [detail, setDetail] = useState(false); // phones: list or chat, one at a time
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [agentOn, setAgentOn] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');

  const list = useMemo(
    () => convos.filter((c) => (filter === 'All' ? true : filter === 'Needs you' ? c.needsHuman : !c.needsHuman)),
    [convos, filter],
  );
  const active = convos.find((c) => c.id === activeId)!;
  const auto = agentOn[active.id] ?? !active.needsHuman;
  const last = (c: Convo) => c.messages[c.messages.length - 1];

  const update = (id: string, fn: (c: Convo) => Convo) => setConvos((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  function open(id: string) {
    setActiveId(id);
    setDetail(true);
    setDraft('');
    update(id, (c) => ({ ...c, unread: 0 }));
  }

  function send(text: string, from: Msg['from'] = 'human') {
    if (!text.trim()) return;
    update(active.id, (c) => ({
      ...c,
      needsHuman: from === 'human' ? false : c.needsHuman,
      messages: [...c.messages, m(String(Date.now()), from, text.trim(), 'Now')],
    }));
    setDraft('');
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(draft);
  }

  return (
    <div className={`inbox${detail ? ' show-detail' : ''}`}>
      <section className="ib-list">
        <h3>Inbox</h3>
        <div className="ib-filters">
          {FILTERS.map((f) => (
            <button key={f} className={`chip${filter === f ? ' on' : ''}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <div className="ib-rows">
          {list.map((c) => (
            <button key={c.id} className={`ib-row${c.id === activeId ? ' active' : ''}`} onClick={() => open(c.id)}>
              <span className="ib-av">
                <Avatar name={c.name} size={40} />
                <span className="ib-badge"><PlatformIcon platform={c.platform} size={16} /></span>
              </span>
              <span className="ib-txt">
                <b>{c.name}</b>
                <small>{last(c).from === 'agent' ? 'Agent: ' : last(c).from === 'human' ? 'You: ' : ''}{last(c).text}</small>
              </span>
              <span className="ib-meta">
                <small>{last(c).at}</small>
                {c.needsHuman ? <Tag tone="warn">Needs you</Tag> : c.unread > 0 && <Tag>{c.unread}</Tag>}
              </span>
            </button>
          ))}
          {!list.length && <p className="muted" style={{ padding: 16 }}>Nothing here. All caught up!</p>}
        </div>
      </section>

      <section className="ib-thread">
        <header>
          <button type="button" className="btn ghost sm m-back" onClick={() => setDetail(false)}><ArrowLeft /></button>
          <Avatar name={active.name} size={36} />
          <div className="hd">
            <b>{active.name}</b>
            <small>via {active.platform === 'INSTAGRAM' ? 'Instagram' : active.platform === 'FACEBOOK' ? 'Messenger' : 'WhatsApp'}</small>
          </div>
          <label className="switch" title="Let the agent reply automatically">
            <input type="checkbox" checked={auto} onChange={(e) => setAgentOn({ ...agentOn, [active.id]: e.target.checked })} />
            <span>Agent {auto ? 'on' : 'paused'}</span>
          </label>
        </header>
        <div className="ib-msgs">
          {active.messages.map((x) => (
            <div key={x.id} className={`bubble ${x.from}`}>
              {x.from === 'agent' && <small className="who">AI agent</small>}
              {x.text}
              <small className="at">{x.at}</small>
            </div>
          ))}
        </div>
        {active.needsHuman && (
          <div className="ib-handoff">
            <CircleAlert /> The agent handed this over: it needs a person to decide.
            <button type="button" className="btn sm" style={{ marginLeft: 'auto' }} onClick={() => toast('Follow-up started. See Follow-ups')}>Start follow-up</button>
          </div>
        )}
        <form className="ib-compose" onSubmit={onSubmit}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Reply to ${active.name}…`} />
          <button className="btn primary" disabled={!draft.trim()}>
            Send <ArrowUpRight />
          </button>
        </form>
      </section>

      <aside className="ib-agent">
        <h3>Reply agent</h3>
        <p className="muted">Answers from your catalogue, prices and shop policies. Passes tricky chats to you.</p>
        <div className="ib-card">
          <b>Suggested reply</b>
          <p>{SUGGESTIONS[active.id]}</p>
          <div className="row">
            <button className="btn sm" onClick={() => setDraft(SUGGESTIONS[active.id])}>Edit</button>
            <button className="btn sm primary" onClick={() => { send(SUGGESTIONS[active.id], 'agent'); toast('Agent reply sent'); }}>
              Send as agent
            </button>
          </div>
        </div>
        <div className="ib-card">
          <b>What the agent knows</b>
          <ul>
            <li><CircleCheck /> Product catalogue (248 items)</li>
            <li><CircleCheck /> Shipping and returns policy</li>
            <li><CircleCheck /> Shop timings and address</li>
          </ul>
        </div>
        <div className="ib-card">
          <b>Hands over to you when</b>
          <ul>
            <li>Customer asks for a discount</li>
            <li>Refund or damage complaints</li>
            <li>Agent isn't sure of the answer</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
