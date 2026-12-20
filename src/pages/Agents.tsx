import { useState } from 'react';
import { CircleCheck, Plus } from '../components/icons';
import { Tag, useToast } from '../components/ui';

type Agent = { id: string; name: string; emoji: string; blurb: string; does: string[]; group: string };

const AGENTS: Agent[] = [
  { id: 'support', group: 'Support', emoji: '💬', name: 'Omnichannel Support Agent', blurb: 'Answers customers on WhatsApp, Instagram and Facebook from one brain.', does: ['Replies from your catalogue and policies', 'Hands tricky chats to you'] },
  { id: 'order', group: 'Orders', emoji: '🔎', name: 'Order Investigation Agent', blurb: 'Finds what happened to an order so you do not have to dig.', does: ['Looks up status, payment and courier', 'Summarises the issue in one line'] },
  { id: 'returns', group: 'Orders', emoji: '↩️', name: 'Returns & Refund Agent', blurb: 'Handles return requests and refunds within your rules.', does: ['Checks the return window', 'Drafts refund or replacement offers'] },
  { id: 'delivery', group: 'Orders', emoji: '🚚', name: 'Delivery Intelligence Agent', blurb: 'Spots late and stuck parcels before customers ask.', does: ['Tracks couriers automatically', 'Messages customers about delays'] },
  { id: 'cod', group: 'Orders', emoji: '💵', name: 'COD Confirmation Agent', blurb: 'Confirms cash-on-delivery orders to cut fake orders.', does: ['Asks the customer to confirm', 'Flags risky orders'] },
  { id: 'cart', group: 'Sales', emoji: '🛒', name: 'Abandoned Cart Agent', blurb: 'Nudges shoppers who left without paying.', does: ['Sends friendly reminders', 'Shares payment links'] },
  { id: 'lead', group: 'Sales', emoji: '🎯', name: 'Lead Qualification Agent', blurb: 'Sorts serious buyers from window shoppers.', does: ['Asks budget and needs', 'Tags hot leads for you'] },
  { id: 'stock', group: 'Sales', emoji: '📦', name: 'Stock Alert Agent', blurb: 'Tells customers when sold-out items are back.', does: ['Takes "notify me" requests', 'Pings them on restock'] },
  { id: 'review', group: 'Growth', emoji: '⭐', name: 'Review Request Agent', blurb: 'Asks happy customers for a review after delivery.', does: ['Picks the right moment', 'Skips unhappy customers'] },
  { id: 'comment', group: 'Growth', emoji: '🗨️', name: 'Comment Reply Agent', blurb: 'Replies to Instagram and Facebook comments.', does: ['Answers price questions', 'Moves buyers to DM'] },
];

const GROUPS = ['All', 'Support', 'Orders', 'Sales', 'Growth'];

export function AgentsPage() {
  const toast = useToast();
  const [on, setOn] = useState<Set<string>>(new Set(['support']));
  const [group, setGroup] = useState('All');

  function toggle(a: Agent) {
    const next = new Set(on);
    if (next.delete(a.id)) toast(`${a.name} switched off`);
    else {
      next.add(a.id);
      toast(`${a.name} is on`);
    }
    setOn(next);
  }

  const list = AGENTS.filter((a) => group === 'All' || a.group === group);

  return (
    <>
      <div className="pagehead">
        <div>
          <h1>Agents</h1>
          <div className="sub">Pick the helpers you want working for your shop. Switch them on or off any time</div>
        </div>
      </div>
      <div className="ib-filters" style={{ margin: '24px 0 16px' }}>
        {GROUPS.map((g) => (
          <button key={g} className={`chip${group === g ? ' on' : ''}`} onClick={() => setGroup(g)}>
            {g}
          </button>
        ))}
        <span className="muted" style={{ marginLeft: 'auto' }}>{on.size} of {AGENTS.length} on</span>
      </div>
      <div className="agent-grid">
        {list.map((a) => {
          const active = on.has(a.id);
          return (
            <div key={a.id} className={`agent-card${active ? ' on' : ''}`}>
              <div className="top">
                <span className="emo">{a.emoji}</span>
                {active ? <Tag tone="good">On</Tag> : <Tag tone="grey">{a.group}</Tag>}
              </div>
              <h3>{a.name}</h3>
              <p>{a.blurb}</p>
              <ul>
                {a.does.map((d) => (
                  <li key={d}><CircleCheck /> {d}</li>
                ))}
              </ul>
              <button className={`btn${active ? '' : ' primary'}`} onClick={() => toggle(a)}>
                {active ? 'Turn off' : (<><Plus /> Add agent</>)}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
