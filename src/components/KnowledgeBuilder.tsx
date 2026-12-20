import { useEffect, useState } from 'react';
import { Check, CircleAlert, Plus, RefreshCw, X } from './icons';
import { Spinner, Tag } from './ui';

/**
 * Teach-the-agent step: read the shop's website, turn it into one knowledge file per topic
 * (About, Delivery, Returns, ...) and let the owner check and edit each one.
 * shortcut: the "scan" is simulated with timers and dummy text, swap for the real scraper API later.
 */

type Raw = { file: string; emoji: string; title: string; from: string; body: string; check?: string };
type Doc = Omit<Raw, 'body'> & { facts: string[] };

/** Each line of the scraped text becomes one editable fact. */
const toDoc = ({ body, ...d }: Raw): Doc => ({ ...d, facts: body.split('\n').map((l) => l.replace(/^[-#\s]+/, '').trim()).filter(Boolean) });

const PAGES = ['/', '/about-us', '/shipping-policy', '/returns', '/size-guide', '/fabrics', '/faq', '/contact', '/stores', '/rewards', '/payment', '/account'];

const SCRAPED: Doc[] = ([
  { file: 'about', emoji: '🏪', title: 'About the shop', from: '/about-us', body: 'Handmade block-print textiles from Jaipur, since 2012.\nEvery piece is printed by hand by artisan families in Sanganer.' },
  { file: 'delivery', emoji: '🚚', title: 'Delivery', from: '/shipping-policy', body: '- Orders ship within 2 working days\n- Metro cities: 3–5 days\n- Rest of India: 5–8 days\n- Free shipping over ₹999, otherwise ₹79\n- Couriers: Delhivery, Blue Dart' },
  { file: 'returns', emoji: '↩️', title: 'Returns & refunds', from: '/returns', body: '- 7 days from delivery\n- Unused, with tags\n- Refund to original payment in 5–7 days\n- Sale items: exchange only', check: 'Your FAQ says 10 days, this page says 7. Which is right?' },
  { file: 'sizes', emoji: '📏', title: 'Size guide', from: '/size-guide', body: '- S: chest 36", length 44"\n- M: chest 38", length 44"\n- L: chest 40", length 46"\n- XL: chest 42", length 46"' },
  { file: 'fabrics', emoji: '🧵', title: 'Fabrics & care', from: '/fabrics', body: '- 100% cotton, mulmul and cambric\n- Natural dyes, colours may bleed in the first wash\n- Hand wash cold, dry in shade' },
  { file: 'orders', emoji: '📦', title: 'Orders', from: '/faq', body: '- Track orders from the link in your SMS or email\n- Orders can be changed or cancelled before they ship' },
  { file: 'payment', emoji: '💳', title: 'Payment', from: '/payment', body: '- UPI, cards, net banking\n- Cash on delivery up to ₹5,000 (₹49 fee)' },
  { file: 'complaints', emoji: '🙋', title: 'Complaints', from: '/faq', body: '- Damaged or wrong item: send a photo within 48 hours of delivery\n- We replace or refund, your choice' },
  { file: 'contact', emoji: '📞', title: 'Contact', from: '/contact', body: '- WhatsApp: +91 98765 43210\n- Email: support@ashatraders.in\n- Mon–Sat, 10am to 7pm' },
  { file: 'stores', emoji: '📍', title: 'Stores', from: '/stores', body: '- Studio: 14 Johari Bazaar, Jaipur (by appointment)' },
  { file: 'rewards', emoji: '🎁', title: 'Rewards', from: '/rewards', body: '- 1 point per ₹100 spent\n- 100 points = ₹100 off' },
  { file: 'account', emoji: '👤', title: 'Your account', from: '/account', body: '- Log in with mobile OTP\n- Saved addresses and order history' },
] as Raw[]).map(toDoc);

export function KnowledgeBuilder() {
  const [url, setUrl] = useState('ashatraders.in');
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [read, setRead] = useState(0);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [openFile, setOpenFile] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState<string[]>([]);

  // Fake crawl: one page every 250ms, then show the topics.
  useEffect(() => {
    if (phase !== 'scanning') return;
    if (read >= PAGES.length) {
      setDocs(SCRAPED);
      setOpenFile(SCRAPED.find((d) => d.check)?.file ?? SCRAPED[0].file);
      setPhase('done');
      return;
    }
    const t = setTimeout(() => setRead(read + 1), 250);
    return () => clearTimeout(t);
  }, [phase, read]);

  const start = () => {
    setRead(0);
    setReviewed([]);
    setPhase('scanning');
  };
  const doc = docs.find((d) => d.file === openFile);
  const update = (patch: Partial<Doc>) => setDocs(docs.map((d) => (d.file === openFile ? { ...d, ...patch } : d)));
  const addTopic = () => {
    const file = `topic-${Date.now()}`;
    setDocs([...docs, { file, emoji: '📝', title: 'New topic', from: 'Added by you', facts: [''] }]);
    setOpenFile(file);
  };
  const remove = (file: string) => {
    const rest = docs.filter((d) => d.file !== file);
    setDocs(rest);
    setOpenFile(rest[0]?.file ?? null);
  };

  return (
    <div className="kb">
      <div className="kb-url">
        <span className="kb-prefix">https://</span>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourshop.com" aria-label="Website address" />
        <button type="button" className="btn primary" disabled={!url.trim() || phase === 'scanning'} onClick={start}>
          {phase === 'done' ? <><RefreshCw /> Read again</> : 'Read my website'}
        </button>
      </div>

      {phase === 'scanning' && (
        <div className="kb-scan">
          <div className="kb-scan-hd">
            <Spinner /> Reading {url} · {read} of {PAGES.length} pages
          </div>
          <div className="ob-bar"><span style={{ width: `${(read / PAGES.length) * 100}%` }} /></div>
          <ul>
            {PAGES.slice(Math.max(0, read - 4), read + 1).map((p, i, arr) => (
              <li key={p} className={i === arr.length - 1 && read < PAGES.length ? 'now' : ''}>
                {i === arr.length - 1 && read < PAGES.length ? <Spinner size={10} /> : <Check />} {url}{p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {phase === 'done' && (
        <>
          <div className="kb-summary">
            <Check /> Read {PAGES.length} pages and wrote <b>{docs.length} topics</b>. Check each one: your agent answers only from these.
            <span className="kb-progress">{reviewed.length}/{docs.length} checked</span>
          </div>
          <div className="kb-split">
            <ul className="kb-files">
              {docs.map((d) => (
                <li key={d.file}>
                  <button type="button" className={d.file === openFile ? 'active' : ''} onClick={() => setOpenFile(d.file)}>
                    <span className="kb-emo">{d.emoji}</span>
                    <span className="kb-name">{d.title}</span>
                    {d.check && !reviewed.includes(d.file) ? (
                      <CircleAlert className="kb-warn" />
                    ) : (
                      reviewed.includes(d.file) && <Check className="kb-ok" />
                    )}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className="kb-add" onClick={addTopic}><Plus /> Add a topic</button>
              </li>
            </ul>

            {doc ? (
              <div className="kb-editor">
                <div className="kb-ed-hd">
                  <span className="kb-emo lg">{doc.emoji}</span>
                  <input className="kb-title" value={doc.title} onChange={(e) => update({ title: e.target.value })} aria-label="Topic title" />
                  <Tag tone="grey">from {doc.from}</Tag>
                  <button type="button" className="btn ghost icon sm" title="Remove topic" aria-label="Remove topic" onClick={() => remove(doc.file)}>
                    <X />
                  </button>
                </div>
                {doc.check && !reviewed.includes(doc.file) && (
                  <div className="kb-check"><CircleAlert /> {doc.check}</div>
                )}
                <ul className="kb-facts">
                  {doc.facts.map((f, i) => (
                    <li key={i}>
                      <span className="kb-bullet" />
                      <input
                        value={f}
                        placeholder="e.g. We ship within 2 working days"
                        aria-label={`Fact ${i + 1}`}
                        onChange={(e) => update({ facts: doc.facts.map((x, j) => (j === i ? e.target.value : x)) })}
                      />
                      <button type="button" className="btn ghost icon sm" aria-label="Remove" onClick={() => update({ facts: doc.facts.filter((_, j) => j !== i) })}>
                        <X />
                      </button>
                    </li>
                  ))}
                  <li>
                    <button type="button" className="linkbtn" onClick={() => update({ facts: [...doc.facts, ''] })}>
                      <Plus /> Add a detail
                    </button>
                  </li>
                </ul>
                <div className="kb-ed-foot">
                  <small className="muted">{doc.facts.filter((f) => f.trim()).length} details</small>
                  <button
                    type="button"
                    className={`btn sm${reviewed.includes(doc.file) ? '' : ' primary'}`}
                    onClick={() => {
                      if (!reviewed.includes(doc.file)) setReviewed([...reviewed, doc.file]);
                      const next = docs.find((d) => d.file !== doc.file && !reviewed.includes(d.file));
                      if (next) setOpenFile(next.file);
                    }}
                  >
                    <Check /> {reviewed.includes(doc.file) ? 'Checked' : 'Looks right'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="kb-editor muted">No topics yet.</div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
