import { useState, type ReactNode } from 'react';
import { Plus, X } from '../components/icons';
import { Avatar, Modal, Tag, useToast, type TagTone } from '../components/ui';

/* Dummy pages: everything lives in component state and resets on reload. */

/* ---------- shared bits ---------- */

function Card({ title, lead, children, onSave }: { title: string; lead?: string; children: ReactNode; onSave?: () => void }) {
  return (
    <section className="set-card">
      <div className="set-hd">
        <h3>{title}</h3>
        {lead && <p>{lead}</p>}
      </div>
      <div className="set-body">{children}</div>
      {onSave && (
        <div className="set-foot">
          <button className="btn primary" onClick={onSave}>Save changes</button>
        </div>
      )}
    </section>
  );
}

function Field({ label, hint, ...input }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...input} />
      {hint && <small className="set-hint">{hint}</small>}
    </label>
  );
}

function Toggle({ label, hint, defaultOn = false }: { label: string; hint?: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <label className="set-toggle">
      <span>
        <b>{label}</b>
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => setOn(e.target.checked)} />
      <i aria-hidden />
    </label>
  );
}

function Head({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="pagehead">
      <div>
        <h1>{title}</h1>
        <div className="sub">{sub}</div>
      </div>
    </div>
  );
}

/* ---------- profile ---------- */

export function ProfilePage() {
  const toast = useToast();
  const [name, setName] = useState('Asha Sharma');
  return (
    <div className="set-page">
      <Head title="Your profile" sub="How you appear to your team, and how you sign in" />

      <Card title="Personal details" onSave={() => toast('Profile saved')}>
        <div className="set-avatar">
          <Avatar name={name} size={64} />
          <div>
            <button className="btn sm">Upload photo</button>
            <small className="set-hint">JPG or PNG, at least 200×200</small>
          </div>
        </div>
        <div className="set-grid">
          <label className="field">
            <span>Full name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <Field label="Job title" defaultValue="Owner" />
          <Field label="Email" type="email" defaultValue="asha@ashatraders.in" />
          <Field label="Mobile" defaultValue="+91 98765 43210" hint="We send urgent alerts here" />
        </div>
      </Card>

      <Card title="Password and sign-in">
        <div className="set-line">
          <span><b>Password</b><small>Last changed 3 months ago</small></span>
          <button className="btn sm">Change password</button>
        </div>
        <div className="set-line">
          <span><b>Google sign-in</b><small>Connected as asha@ashatraders.in</small></span>
          <Tag tone="good">Connected</Tag>
        </div>
        <Toggle label="Two-step verification" hint="Ask for a code from your phone when you log in" />
      </Card>

      <Card title="My notifications" lead="Where you hear about things that need you">
        <Toggle label="Urgent cases on WhatsApp" hint="Angry customers, refunds, public complaints" defaultOn />
        <Toggle label="Daily summary by email" hint="Every morning at 9:00 am" defaultOn />
        <Toggle label="Browser notifications" hint="While Headquarter is open" />
      </Card>

      <Card title="Danger zone">
        <div className="set-line">
          <span><b>Log out everywhere</b><small>Signs you out on every phone and computer</small></span>
          <button className="btn sm danger" onClick={() => toast('Logged out on other devices')}>Log out everywhere</button>
        </div>
      </Card>
    </div>
  );
}

/* ---------- settings ---------- */

const TABS = ['Business', 'Agent', 'Working hours', 'Billing'] as const;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function SettingsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Business');
  const [tone, setTone] = useState('Warm and friendly');
  const [open, setOpen] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const save = () => toast('Settings saved');

  return (
    <div className="set-page">
      <Head title="Settings" sub="Your business, your agent and how Headquarter works for you" />
      <div className="set-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Business' && (
        <>
          <Card title="Business details" lead="Your agent uses these when it talks to customers" onSave={save}>
            <div className="set-grid">
              <Field label="Business name" defaultValue="Asha Traders" />
              <Field label="Website" defaultValue="ashatraders.in" />
              <Field label="Support email" defaultValue="support@ashatraders.in" />
              <Field label="Support phone" defaultValue="+91 98765 43210" />
              <Field label="City" defaultValue="Jaipur" />
              <Field label="GST number (optional)" placeholder="08ABCDE1234F1Z5" />
            </div>
          </Card>
          <Card title="Region" onSave={save}>
            <div className="set-grid">
              <label className="field">
                <span>Currency</span>
                <select defaultValue="INR"><option value="INR">₹ Indian rupee</option><option value="USD">$ US dollar</option></select>
              </label>
              <label className="field">
                <span>Time zone</span>
                <select defaultValue="IST"><option value="IST">India (IST, UTC+5:30)</option><option value="UTC">UTC</option></select>
              </label>
            </div>
          </Card>
        </>
      )}

      {tab === 'Agent' && (
        <>
          <Card title="How your agent sounds" onSave={save}>
            <div className="field">
              <span>Tone</span>
              <div className="ob-chips">
                {['Warm and friendly', 'Short and simple', 'Polite and formal'].map((t) => (
                  <button key={t} className={`chip${tone === t ? ' on' : ''}`} onClick={() => setTone(t)}>{t}</button>
                ))}
              </div>
            </div>
            <Field label="Agent's name" defaultValue="Asha Traders Support" hint="Shown at the end of replies, if you like" />
            <Toggle label="Use emojis now and then" defaultOn />
            <Toggle label="Reply in the customer's language" hint="Hindi, English, Hinglish and more" defaultOn />
          </Card>
          <Card title="What the agent can do alone" lead="Anything switched off comes to Needs you first" onSave={save}>
            <Toggle label="Answer product and delivery questions" defaultOn />
            <Toggle label="Share payment links" defaultOn />
            <Toggle label="Offer replacements for damaged items" />
            <Toggle label="Give refunds" hint="Recommended off. Refunds always ask you first" />
            <Field label="Highest discount the agent may offer (%)" type="number" defaultValue={5} min={0} max={50} />
          </Card>
          <Card title="Nightly comment sweep">
            <Toggle label="Read new comments every night" defaultOn />
            <Field label="Run at" type="time" defaultValue="02:00" />
          </Card>
        </>
      )}

      {tab === 'Working hours' && (
        <Card title="When a person is around" lead="Outside these hours the agent tells customers when you'll be back" onSave={save}>
          <div className="set-days">
            {DAYS.map((d) => (
              <button key={d} className={`chip${open.includes(d) ? ' on' : ''}`} onClick={() => setOpen(open.includes(d) ? open.filter((x) => x !== d) : [...open, d])}>
                {d}
              </button>
            ))}
          </div>
          <div className="set-grid">
            <Field label="Opens" type="time" defaultValue="10:00" />
            <Field label="Closes" type="time" defaultValue="19:00" />
          </div>
          <Toggle label="Agent keeps answering after hours" hint="Urgent cases still wait for you in the morning" defaultOn />
        </Card>
      )}

      {tab === 'Billing' && (
        <>
          <Card title="Your plan">
            <div className="set-plan">
              <div>
                <Tag>Growth</Tag>
                <h2>₹2,499<small>/month</small></h2>
                <p className="muted">3 channels · 3 team members · 5,000 agent replies a month</p>
              </div>
              <button className="btn">Change plan</button>
            </div>
            <div className="set-usage">
              <span>Agent replies this month</span>
              <b>3,180 of 5,000</b>
              <div className="ob-bar"><span style={{ width: '64%' }} /></div>
            </div>
          </Card>
          <Card title="Invoices">
            {['Dec 2026', 'Nov 2026', 'Oct 2026'].map((m) => (
              <div key={m} className="set-line">
                <span><b>{m}</b><small>₹2,499 · Paid</small></span>
                <button className="btn ghost sm">Download</button>
              </div>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}

/* ---------- users ---------- */

type Role = 'Owner' | 'Admin' | 'Agent' | 'Viewer';
type User = { id: string; name: string; email: string; role: Role; status: 'Active' | 'Invited'; last: string };

const ROLE_INFO: Record<Role, string> = {
  Owner: 'Everything, including billing',
  Admin: 'Everything except billing',
  Agent: 'Replies to customers and handles Needs you',
  Viewer: 'Can look, cannot reply or change anything',
};
const ROLE_TONE: Record<Role, TagTone> = { Owner: 'accent', Admin: 'good', Agent: 'grey', Viewer: 'grey' };

const SEED: User[] = [
  { id: 'u1', name: 'Asha Sharma', email: 'asha@ashatraders.in', role: 'Owner', status: 'Active', last: 'Now' },
  { id: 'u2', name: 'Rohan Sharma', email: 'rohan@ashatraders.in', role: 'Admin', status: 'Active', last: '2 hours ago' },
  { id: 'u3', name: 'Meena Gupta', email: 'meena@ashatraders.in', role: 'Agent', status: 'Active', last: 'Yesterday' },
  { id: 'u4', name: 'Karan Joshi', email: 'karan@gmail.com', role: 'Agent', status: 'Invited', last: '—' },
];

export function UsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState(SEED);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('Agent');

  const invite = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Enter a valid email', true);
    setUsers([...users, { id: String(Date.now()), name: email.split('@')[0], email, role, status: 'Invited', last: '—' }]);
    toast(`Invite sent to ${email}`);
    setEmail('');
    setInviting(false);
  };

  return (
    <div className="set-page">
      <div className="pagehead">
        <div>
          <h1>Team</h1>
          <div className="sub">{users.length} of 5 seats used on your plan</div>
        </div>
        <button className="btn primary" onClick={() => setInviting(true)}><Plus /> Invite someone</button>
      </div>

      <section className="set-card">
        <div className="set-table" role="table">
          <div className="set-tr head" role="row">
            <span>Person</span><span>Role</span><span>Last active</span><span />
          </div>
          {users.map((u) => (
            <div key={u.id} className="set-tr" role="row">
              <span className="set-user">
                <Avatar name={u.name} size={36} />
                <span>
                  <b>{u.name}</b>
                  <small>{u.email}</small>
                </span>
              </span>
              <span>
                {u.role === 'Owner' ? (
                  <Tag tone={ROLE_TONE[u.role]}>Owner</Tag>
                ) : (
                  <select
                    className="set-role"
                    value={u.role}
                    aria-label={`Role for ${u.name}`}
                    onChange={(e) => { setUsers(users.map((x) => (x.id === u.id ? { ...x, role: e.target.value as Role } : x))); toast(`${u.name} is now ${e.target.value}`); }}
                  >
                    {(['Admin', 'Agent', 'Viewer'] as Role[]).map((r) => <option key={r}>{r}</option>)}
                  </select>
                )}
              </span>
              <span className="muted">{u.status === 'Invited' ? <Tag tone="warn">Invite sent</Tag> : u.last}</span>
              <span className="set-actions">
                {u.role !== 'Owner' && (
                  <button className="btn ghost icon sm" title="Remove" aria-label={`Remove ${u.name}`} onClick={() => { setUsers(users.filter((x) => x.id !== u.id)); toast(`${u.name} removed`); }}>
                    <X />
                  </button>
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      <Card title="What each role can do">
        <ul className="set-roles">
          {(Object.keys(ROLE_INFO) as Role[]).map((r) => (
            <li key={r}><Tag tone={ROLE_TONE[r]}>{r}</Tag> {ROLE_INFO[r]}</li>
          ))}
        </ul>
      </Card>

      {inviting && (
        <Modal
          title="Invite someone to your team"
          onClose={() => setInviting(false)}
          footer={
            <>
              <button className="btn ghost" onClick={() => setInviting(false)}>Cancel</button>
              <button className="btn primary" onClick={invite}>Send invite</button>
            </>
          }
        >
          <div className="mb">
          <label className="field">
            <span>Email</span>
            <input type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
          </label>
          <div className="field">
            <span>Role</span>
            <div className="set-rolepick">
              {(['Admin', 'Agent', 'Viewer'] as Role[]).map((r) => (
                <label key={r} className={`ob-item check${role === r ? ' on' : ''}`}>
                  <input type="radio" name="role" checked={role === r} onChange={() => setRole(r)} />
                  <span className="t"><b>{r}</b><small>{ROLE_INFO[r]}</small></span>
                </label>
              ))}
            </div>
          </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
