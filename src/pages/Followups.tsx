import { useState } from 'react';
import { ArrowLeft, Check, CircleAlert } from '../components/icons';
import { Avatar, PlatformIcon, Tag, useToast, type TagTone } from '../components/ui';
import type { Platform } from '../lib/api';

type StepState = 'done' | 'now' | 'next';
type Step = { who: 'customer' | 'agent' | 'you'; title: string; text?: string; when: string; state: StepState };
type Case = {
  id: string;
  user: string;
  platform: Platform;
  issue: string;
  source: 'comment' | 'message';
  state: 'waiting' | 'resolved' | 'needs';
  steps: Step[];
};

const STATE: Record<Case['state'], { label: string; tone: TagTone }> = {
  waiting: { label: 'Following up', tone: 'accent' },
  needs: { label: 'Needs you', tone: 'warn' },
  resolved: { label: 'Customer happy', tone: 'good' },
};

export const FOLLOWUPS: Case[] = [
  { id: '1', user: 'neha_k', source: 'comment', platform: 'INSTAGRAM', issue: 'Order delay · #1038', state: 'waiting', steps: [
    { who: 'customer', title: 'Commented', text: 'Ordered 10 days ago and still nothing. Very disappointed 😡', when: '20 Dec, 11:42 pm', state: 'done' },
    { who: 'you', title: 'You approved the public reply', text: "We're really sorry about the wait. Tracking is on its way to your DMs.", when: '21 Dec, 9:05 am', state: 'done' },
    { who: 'agent', title: 'Agent sent tracking by DM', text: 'Courier: Delhivery · expected 23 Dec', when: '21 Dec, 9:06 am', state: 'done' },
    { who: 'agent', title: 'Check the parcel moved', text: 'If still stuck after 24h, the agent tells you and offers a refund.', when: 'Tomorrow, 9:00 am', state: 'now' },
    { who: 'agent', title: 'Ask if it arrived', text: 'A friendly "did it reach you safely?" message.', when: '24 Dec', state: 'next' },
    { who: 'agent', title: 'Ask for feedback or a review', text: 'Only if the customer says they are happy.', when: 'After reply', state: 'next' },
  ] },
  { id: '2', user: 'Vikram Rao', source: 'comment', platform: 'FACEBOOK', issue: 'Refund · damaged item', state: 'needs', steps: [
    { who: 'customer', title: 'Commented', text: 'The stitching came apart after one wash. I want my money back.', when: '20 Dec, 10:15 pm', state: 'done' },
    { who: 'you', title: 'You approved the public reply', when: '21 Dec, 9:08 am', state: 'done' },
    { who: 'customer', title: 'Replied by message', text: "Photo attached. I'd prefer a refund, not a replacement.", when: '21 Dec, 11:30 am', state: 'done' },
    { who: 'agent', title: 'Agent paused: refunds need your decision', text: 'Suggested: refund ₹1,450 to original payment.', when: 'Now', state: 'now' },
    { who: 'agent', title: 'Confirm refund and ask if all is well', when: 'After you approve', state: 'next' },
  ] },
  { id: '3', user: 'ankita_p', source: 'comment', platform: 'INSTAGRAM', issue: 'Wrong colour · #1021', state: 'resolved', steps: [
    { who: 'customer', title: 'Commented', text: 'Received the wrong colour, I ordered maroon!', when: '19 Dec', state: 'done' },
    { who: 'you', title: 'You approved the public reply', when: '19 Dec', state: 'done' },
    { who: 'agent', title: 'Agent arranged a free swap', text: 'Maroon kurta shipped, pickup booked.', when: '20 Dec', state: 'done' },
    { who: 'customer', title: 'Said thank you', text: 'Got it, love it! Thanks so much 😍', when: '21 Dec', state: 'done' },
    { who: 'agent', title: 'Closed. Review request sent', when: '21 Dec', state: 'done' },
  ] },
  { id: '4', user: 'Sanjay Verma', source: 'message', platform: 'WHATSAPP', issue: 'Damaged parcel · #1042', state: 'waiting', steps: [
    { who: 'customer', title: 'Messaged on WhatsApp', text: 'My order #1042 arrived damaged. I want a refund.', when: '20 Dec, 6:10 pm', state: 'done' },
    { who: 'agent', title: 'Agent apologised and flagged it', text: "I'm so sorry about that, Sanjay. Someone will be in touch shortly.", when: '20 Dec, 6:10 pm', state: 'done' },
    { who: 'you', title: 'You approved a replacement', text: 'Replacement dispatched, no charge.', when: '21 Dec, 9:20 am', state: 'done' },
    { who: 'agent', title: 'Check the replacement shipped', when: 'Tomorrow, 9:00 am', state: 'now' },
    { who: 'agent', title: 'Ask if everything is fine now', when: '24 Dec', state: 'next' },
  ] },
  { id: '5', user: 'Priya Nair', source: 'message', platform: 'WHATSAPP', issue: 'Late delivery · Friday deadline', state: 'needs', steps: [
    { who: 'customer', title: 'Messaged on WhatsApp', text: 'Also need it by Friday, Jaipur to Pune', when: '20 Dec, 10:05 am', state: 'done' },
    { who: 'agent', title: 'Agent paused: discount and deadline need you', when: 'Now', state: 'now' },
    { who: 'agent', title: 'Send confirmation and check back after delivery', when: 'After you approve', state: 'next' },
  ] },
];

const WHO = { customer: 'Customer', agent: 'AI agent', you: 'You' };

export function FollowupsPage() {
  const toast = useToast();
  const [cases, setCases] = useState(FOLLOWUPS);
  const [activeId, setActiveId] = useState('1');
  const [detail, setDetail] = useState(false); // phones: list or case, one at a time
  const [src, setSrc] = useState<'all' | 'comment' | 'message'>('all');
  const shown = cases.filter((c) => src === 'all' || c.source === src);
  const active = cases.find((c) => c.id === activeId)!;
  const set = (id: string, state: Case['state']) => setCases(cases.map((c) => (c.id === id ? { ...c, state } : c)));

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Follow-ups</h1>
          <div className="sub">After you approve a reply, the agent keeps checking in until the customer is happy</div>
        </div>
      </div>

      <div className={`cm-split${detail ? ' show-detail' : ''}`}>
        <section className="cm-queue">
          <div className="ib-filters">
            {(['all', 'comment', 'message'] as const).map((k) => (
              <button key={k} className={`chip${src === k ? ' on' : ''}`} onClick={() => setSrc(k)}>
                {k === 'all' ? 'All' : k === 'comment' ? 'Comments' : 'Messages'}
              </button>
            ))}
          </div>
          {shown.map((c) => (
            <button key={c.id} className={`cm-item${c.id === activeId ? ' active' : ''}`} onClick={() => { setActiveId(c.id); setDetail(true); }}>
              <Avatar name={c.user} size={32} />
              <span className="ib-txt">
                <b>{c.user}</b>
                <small>{c.source === 'message' ? '✉ ' : '💬 '}{c.issue}</small>
              </span>
              <Tag tone={STATE[c.state].tone}>{STATE[c.state].label}</Tag>
            </button>
          ))}
        </section>

        <section className="cm-detail">
          <button type="button" className="btn ghost sm m-back" onClick={() => setDetail(false)}><ArrowLeft /> Back</button>
          <div className="cm-ctx">
            <PlatformIcon platform={active.platform} size={20} />
            <b>{active.user}</b> · {active.issue} · from a {active.source}
            <Tag tone={STATE[active.state].tone} className="end">{STATE[active.state].label}</Tag>
          </div>

          {active.state === 'needs' && (
            <div className="ib-handoff" style={{ margin: 0 }}>
              <CircleAlert /> The agent stopped because this needs your decision.
            </div>
          )}

          <ol className="tl">
            {active.steps.map((s, i) => (
              <li key={i} className={`${s.state} ${s.who}`}>
                <span className="pin">{s.state === 'done' ? <Check /> : null}</span>
                <div>
                  <small>{WHO[s.who]} · {s.when}</small>
                  <b>{s.title}</b>
                  {s.text && <p>{s.text}</p>}
                </div>
              </li>
            ))}
          </ol>

          <div className="cm-bar">
            <button className="btn" onClick={() => toast('Agent paused. You can reply yourself')}>Take over</button>
            {active.state === 'needs' && (
              <button className="btn primary" onClick={() => { set(active.id, 'waiting'); toast('Approved. Agent continues the follow-up'); }}>
                Approve and continue
              </button>
            )}
            {active.state === 'waiting' && (
              <button className="btn dark" onClick={() => { set(active.id, 'resolved'); toast('Marked as resolved'); }}>
                Mark customer satisfied
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
