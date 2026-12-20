import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import Gmail from '@thesvg/react/gmail';
import Google from '@thesvg/react/google';
import { ArrowLeft, ArrowRight, Check } from '../components/icons';
import { LogoMark } from '../components/Logo';
import { PlatformIcon } from '../components/ui';
import { KnowledgeBuilder } from '../components/KnowledgeBuilder';
import type { Platform } from '../lib/api';

/* Dummy flow: nothing is saved or sent anywhere. Every button just moves the UI along. */

/* ---------- login ---------- */

export function LoginPage() {
  const navigate = useNavigate();
  const go = (e: FormEvent) => {
    e.preventDefault();
    navigate('/dashboard');
  };
  return (
    <div className="auth">
      <div className="side">
        <div className="logo" style={{ padding: 0 }}>
          <LogoMark size={36} onAccent /> Headquarter
        </div>
        <div>
          <h2>Every customer message, comment and email. One place.</h2>
          <p>Your AI agent answers the easy ones and brings you only what needs a person.</p>
        </div>
        <small>Trusted by small shops across India</small>
      </div>
      <div className="form">
        <form className="box" onSubmit={go}>
          <h2>Welcome back</h2>
          <p className="lead">Log in to your business</p>
          <button type="button" className="btn lg ob-google" onClick={() => navigate('/dashboard')}>
            <Google width={18} height={18} aria-hidden /> Continue with Google
          </button>
          <div className="ob-or">or</div>
          <label className="field">
            <span>Email</span>
            <input type="email" placeholder="you@yourshop.com" autoComplete="email" />
          </label>
          <label className="field">
            <span>Password</span>
            <input type="password" autoComplete="current-password" />
          </label>
          <button className="btn primary lg">Log in</button>
          <p className="alt">
            New business? <Link to="/onboarding">Get started free</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

/* ---------- onboarding wizard ---------- */

const STEPS = [
  { title: 'Your account', hint: 'Who is setting this up' },
  { title: 'Your business', hint: 'What you sell and where' },
  { title: 'Connect channels', hint: 'Where customers reach you' },
  { title: 'Teach your agent', hint: 'Answers it can give' },
  { title: 'Pick agents', hint: 'What it should handle' },
  { title: 'When to call you', hint: 'Your handover rules' },
];

const CATEGORIES = ['Clothing & fashion', 'Jewellery', 'Home & decor', 'Beauty', 'Food & bakery', 'Electronics', 'Other'];
const CHANNELS: { id: string; name: string; note: string; platform?: Platform }[] = [
  { id: 'wa', name: 'WhatsApp', note: 'Customer chats', platform: 'WHATSAPP' },
  { id: 'ig', name: 'Instagram', note: 'DMs and comments', platform: 'INSTAGRAM' },
  { id: 'fb', name: 'Facebook', note: 'Messenger and comments', platform: 'FACEBOOK' },
  { id: 'mail', name: 'Email', note: 'Your support inbox' },
];
const AGENT_PICKS = [
  { id: 'support', name: 'Omnichannel Support', blurb: 'Answers questions on every channel' },
  { id: 'order', name: 'Order Investigation', blurb: 'Finds where an order is' },
  { id: 'returns', name: 'Returns & Refunds', blurb: 'Handles return requests' },
  { id: 'delivery', name: 'Delivery Intelligence', blurb: 'Spots late parcels early' },
  { id: 'comments', name: 'Comment Watch', blurb: 'Reads comments every night' },
  { id: 'followup', name: 'Follow-up', blurb: 'Checks in until customers are happy' },
];
const RULES = ['Any refund request', 'Discount or price haggling', 'Angry or upset customer', 'Public complaint in comments', 'Agent is not sure of the answer', 'Orders above ₹5,000'];
const TONES = ['Warm and friendly', 'Short and simple', 'Polite and formal'];

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [biz, setBiz] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [connected, setConnected] = useState<string[]>([]);
  const [tone, setTone] = useState(TONES[0]);
  const [agents, setAgents] = useState(['support', 'comments', 'followup']);
  const [rules, setRules] = useState(RULES.slice(0, 4));
  const [done, setDone] = useState(false);

  const last = step === STEPS.length - 1;
  const next = () => (last ? setDone(true) : setStep(step + 1));

  if (done)
    return (
      <div className="ob-done">
        <div className="ob-done-card">
          <span className="ob-check"><Check /></span>
          <h1>{biz || 'Your shop'} is ready 🎉</h1>
          <p>
            Your agent is now watching {connected.length || 'your'} channel{connected.length === 1 ? '' : 's'}. It will answer the easy
            questions and put anything that needs you in <b>Needs you</b>.
          </p>
          <ul>
            <li><Check /> {connected.length} channel{connected.length === 1 ? '' : 's'} connected</li>
            <li><Check /> {agents.length} agents switched on</li>
            <li><Check /> {rules.length} handover rules</li>
          </ul>
          <button className="btn primary lg" onClick={() => navigate('/dashboard')}>
            Go to my dashboard <ArrowRight />
          </button>
        </div>
      </div>
    );

  return (
    <div className="ob">
      <aside className="ob-rail">
        <div className="logo" style={{ padding: 0 }}>
          <LogoMark size={32} /> Headquarter
        </div>
        <ol className="ob-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className={i < step ? 'done' : i === step ? 'now' : ''}>
              <button type="button" disabled={i > step} onClick={() => setStep(i)}>
                <span className="dot">{i < step ? <Check /> : i + 1}</span>
                <span>
                  <b>{s.title}</b>
                  <small>{s.hint}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <small className="muted">Takes about 5 minutes. You can change everything later.</small>
      </aside>

      <main className="ob-main">
        <div className="ob-bar"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <div className={`ob-body${step === 3 ? ' wide' : ''}`}>
          <small className="ob-count">Step {step + 1} of {STEPS.length}</small>

          {step === 0 && (
            <Section title="Let's set up your account" lead="You'll be the owner. You can invite your team later.">
              <button type="button" className="btn lg ob-google" onClick={next}>
                <Google width={18} height={18} aria-hidden /> Sign up with Google
              </button>
              <div className="ob-or">or</div>
              <div className="ob-grid2">
                <Field label="Your name" placeholder="Asha Sharma" />
                <Field label="Mobile number" placeholder="+91 98765 43210" />
              </div>
              <Field label="Work email" placeholder="you@yourshop.com" type="email" />
              <Field label="Password" type="password" placeholder="At least 8 characters" />
            </Section>
          )}

          {step === 1 && (
            <Section title="Tell us about your business" lead="This helps your agent sound like you.">
              <label className="field">
                <span>Business name</span>
                <input value={biz} onChange={(e) => setBiz(e.target.value)} placeholder="Asha Traders" />
              </label>
              <div className="field">
                <span>What do you sell?</span>
                <div className="ob-chips">
                  {CATEGORIES.map((c) => (
                    <button key={c} type="button" className={`chip${category === c ? ' on' : ''}`} onClick={() => setCategory(c)}>{c}</button>
                  ))}
                </div>
              </div>
              <div className="ob-grid2">
                <Field label="City" placeholder="Jaipur" />
                <Field label="Website (optional)" placeholder="ashatraders.in" />
              </div>
              <div className="field">
                <span>Messages a day, roughly</span>
                <div className="seg">
                  {['Under 20', '20–100', '100–500', '500+'].map((v, i) => <button key={v} type="button" className={i === 1 ? 'on' : ''}>{v}</button>)}
                </div>
              </div>
            </Section>
          )}

          {step === 2 && (
            <Section title="Connect where your customers talk to you" lead="Connect at least one. The agent reads messages, comments and emails from here.">
              <div className="ob-list">
                {CHANNELS.map((c) => {
                  const on = connected.includes(c.id);
                  return (
                    <div key={c.id} className={`ob-item${on ? ' on' : ''}`}>
                      {c.platform ? <PlatformIcon platform={c.platform} size={32} /> : <Gmail width={32} height={32} aria-hidden />}
                      <span className="t"><b>{c.name}</b><small>{on ? 'Connected' : c.note}</small></span>
                      <button type="button" className={`btn sm${on ? '' : ' primary'}`} onClick={() => setConnected(toggle(connected, c.id))}>
                        {on ? <><Check /> Connected</> : 'Connect'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </Section>
          )}

          {step === 3 && (
            <Section title="Teach your agent about your shop" lead="Give us your website and we'll read it for you. Then check what we found. Your agent only answers from this.">
              <KnowledgeBuilder />
              <div className="ob-drop" style={{ marginTop: 20 }}>
                <b>Got more? Drop files here</b>
                <small>Catalogue, price list, policies. PDF, CSV or Excel</small>
                <button type="button" className="btn sm">Choose files</button>
              </div>
              <div className="field" style={{ marginTop: 20 }}>
                <span>How should your agent sound?</span>
                <div className="ob-chips">
                  {TONES.map((t) => (
                    <button key={t} type="button" className={`chip${tone === t ? ' on' : ''}`} onClick={() => setTone(t)}>{t}</button>
                  ))}
                </div>
              </div>
            </Section>
          )}

          {step === 4 && (
            <Section title="Pick the agents you want" lead="Start small. You can add more from the Agents page any time.">
              <div className="ob-cards">
                {AGENT_PICKS.map((a) => {
                  const on = agents.includes(a.id);
                  return (
                    <button key={a.id} type="button" className={`ob-card${on ? ' on' : ''}`} onClick={() => setAgents(toggle(agents, a.id))}>
                      <span className="tick">{on && <Check />}</span>
                      <b>{a.name}</b>
                      <small>{a.blurb}</small>
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          {step === 5 && (
            <Section title="When should the agent hand over to you?" lead="These show up in Needs you. The agent never decides them alone.">
              <div className="ob-list">
                {RULES.map((r) => (
                  <label key={r} className={`ob-item check${rules.includes(r) ? ' on' : ''}`}>
                    <input type="checkbox" checked={rules.includes(r)} onChange={() => setRules(toggle(rules, r))} />
                    <span className="t"><b>{r}</b></span>
                  </label>
                ))}
              </div>
              <div className="ob-grid2" style={{ marginTop: 20 }}>
                <Field label="Alert me on WhatsApp" placeholder="+91 98765 43210" />
                <Field label="Daily summary at" placeholder="9:00 am" />
              </div>
            </Section>
          )}
        </div>

        <footer className="ob-foot">
          {step > 0 ? (
            <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}><ArrowLeft /> Back</button>
          ) : (
            <Link className="btn ghost" to="/login">I already have an account</Link>
          )}
          <span style={{ flex: 1 }} />
          {step === 2 && !connected.length && <button type="button" className="btn ghost" onClick={next}>Skip for now</button>}
          <button type="button" className="btn primary lg" onClick={next}>
            {last ? 'Finish setup' : 'Continue'} <ArrowRight />
          </button>
        </footer>
      </main>
    </div>
  );
}

function Section({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <>
      <h1 className="ob-title">{title}</h1>
      <p className="ob-lead">{lead}</p>
      {children}
    </>
  );
}

function Field({ label, ...input }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...input} />
    </label>
  );
}
