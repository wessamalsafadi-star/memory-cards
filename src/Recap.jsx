import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';

const fmt = (n) => Number(n || 0).toLocaleString('en-GB');
// 2894500 -> "2.9M", 185000 -> "185K"
const money = (n) => {
  const v = Number(n || 0);
  if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(/\.0$/, '')}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 1e3) return `${Math.round(v / 1e3)}K`;
  return fmt(v);
};
const plural = (n, one, many) => (Number(n) === 1 ? one : many);
const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Counts up from zero when the card appears.
function Count({ to, delay = 350, duration = 1100 }) {
  const target = Number(to || 0);
  const [value, setValue] = useState(reduceMotion() ? target : 0);
  useEffect(() => {
    if (reduceMotion()) {
      setValue(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.max(0, Math.min(1, (now - start - delay) / duration));
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, delay, duration]);
  return <>{fmt(value)}</>;
}

const rise = (delay) => ({ className: 'rise', style: { animationDelay: `${delay}s` } });

function Tile({ value, label, delay, tone }) {
  return (
    <div className={`tile rise ${tone}`} style={{ animationDelay: `${delay}s` }}>
      <b><Count to={value} delay={delay * 1000} duration={700} /></b>
      <span>{label}</span>
    </div>
  );
}

function buildCards({ name, data, year, onNext, onRestart, onSave, keepsakeRef, saving }) {
  const d = data || {};
  const first = d.first_name || String(name || '').split(' ')[0] || 'there';
  const enquiries = d.enquiries || {};
  const viewings = d.viewings || {};
  const listings = d.listings || {};
  const deals = d.deals || {};
  const months = deals.months || [];
  const communities = d.top_communities || [];
  const standout = d.standout_month;
  const firstDeal = d.first_deal;
  const next = d.next || {};
  const cards = [];

  cards.push({
    key: 'cover',
    tone: 'slate',
    body: (
      <>
        <span className="wordmark rise">betterhomes</span>
        <div className="mid wide">
          <span {...rise(0.15)} className="eyebrow sand-text rise">Your year, your story</span>
          <div className="year rise" aria-hidden="true" style={{ animationDelay: '.3s', animationDuration: '.9s' }}>{year}</div>
          <h1 className="title rise" style={{ animationDelay: '.7s' }}>{first}, this was your year.</h1>
          <p className="body soft rise" style={{ animationDelay: '.95s' }}>
            The people who came to you, the doors you opened, and the homes you helped them find.
          </p>
        </div>
        <button className="cta rise" style={{ animationDelay: '1.3s' }} onClick={onNext}>See my year</button>
      </>
    ),
  });

  if (firstDeal && firstDeal.date) {
    const when = new Date(firstDeal.date);
    const month = when.toLocaleString('en-GB', { month: 'long', timeZone: 'Asia/Dubai' });
    const yr = when.toLocaleString('en-GB', { year: 'numeric', timeZone: 'Asia/Dubai' });
    cards.push({
      key: 'began',
      tone: 'mist',
      eyebrow: 'Where it began',
      body: (
        <div className="mid">
          <h2 className="head rise">Remember your first deal?</h2>
          <p {...rise(0.25)} className="body rise">Your first one with betterhomes was completed in</p>
          <div className="display rise" style={{ animationDelay: '.55s', animationDuration: '.9s' }}>{month}<br />{yr}</div>
          <div className="rule fillx" style={{ animationDelay: '1s' }} />
          <div className="inline rise" style={{ animationDelay: '1.1s' }}>
            <span className="medium"><Count to={firstDeal.all_time_deals} delay={1200} /></span>
            <span className="body">{plural(firstDeal.all_time_deals, 'deal', 'deals')} since then, and counting.</span>
          </div>
          <p {...rise(1.9)} className="body rise">Thank you for every one of them.</p>
        </div>
      ),
    });
  }

  if (enquiries.total > 0) {
    cards.push({
      key: 'enquiries',
      tone: 'denim',
      eyebrow: 'The people who came to you',
      body: (
        <div className="mid">
          <h2 className="head rise">It starts with a conversation.</h2>
          <div className="stat rise" style={{ animationDelay: '.3s' }}>
            <span className="big sand-text"><Count to={enquiries.total} /></span>
            <span className="lede">new {plural(enquiries.total, 'enquiry', 'enquiries')} looked after</span>
          </div>
          <div className="grid2">
            <Tile value={enquiries.buyers} label="buyers" delay={1.3} tone="glass" />
            <Tile value={enquiries.tenants} label="tenants" delay={1.4} tone="glass" />
            <Tile value={enquiries.sellers} label="sellers" delay={1.5} tone="glass" />
            <Tile value={enquiries.landlords} label="landlords" delay={1.6} tone="glass" />
          </div>
        </div>
      ),
    });
  }

  if (viewings.total > 0) {
    cards.push({
      key: 'viewings',
      tone: 'sand',
      eyebrow: 'The doors you opened',
      body: (
        <div className="mid">
          <h2 className="head rise">You opened doors.</h2>
          <div className="stat rise" style={{ animationDelay: '.3s' }}>
            <span className="big"><Count to={viewings.total} /></span>
            <span className="lede">{plural(viewings.total, 'viewing', 'viewings')} arranged</span>
          </div>
          <div className="rule fillx" style={{ animationDelay: '1.3s' }} />
          <p {...rise(1.5)} className="body rise">
            {viewings.busiest_day ? `${viewings.busiest_day}s were your busiest day. ` : ''}A year of showing people what's possible.
          </p>
        </div>
      ),
    });
  }

  if (listings.total > 0) {
    cards.push({
      key: 'listings',
      tone: 'mist',
      eyebrow: 'The homes you brought to market',
      body: (
        <div className="mid">
          <h2 className="head rise">Every home deserves a stage.</h2>
          <div className="stat rise" style={{ animationDelay: '.3s' }}>
            <span className="big denim-text"><Count to={listings.total} /></span>
            <span className="lede">{plural(listings.total, 'listing', 'listings')} went live</span>
          </div>
          <div className="grid2">
            <Tile value={listings.sale} label="for sale" delay={1.3} tone="paper" />
            <Tile value={listings.rent} label="for rent" delay={1.4} tone="paper" />
          </div>
          <p {...rise(1.7)} className="body rise">Owners trusted you with their homes. You gave each one its moment.</p>
        </div>
      ),
    });
  }

  if (deals.total > 0) {
    cards.push({
      key: 'deals',
      tone: 'slate',
      eyebrow: 'The moments you made happen',
      body: (
        <div className="mid">
          <h2 className="head rise">You made it happen.</h2>
          <div className="stat rise" style={{ animationDelay: '.3s' }}>
            <span className="big sand-text"><Count to={deals.total} /></span>
            <span className="lede">{plural(deals.total, 'deal', 'deals')}</span>
          </div>
          <div className="split">
            <div className="splitbar fillx" role="img" aria-label={`${deals.sales} sales and ${deals.lettings} lettings`} style={{ animationDelay: '1.3s' }}>
              {deals.sales > 0 && <div style={{ flex: deals.sales, background: 'var(--sand)' }} />}
              {deals.lettings > 0 && <div style={{ flex: deals.lettings, background: 'var(--powder)' }} />}
            </div>
            <div className="legend rise" style={{ animationDelay: '1.7s' }}>
              <span><i style={{ background: 'var(--sand)' }} />{fmt(deals.sales)} {plural(deals.sales, 'sale', 'sales')}</span>
              <span><i style={{ background: 'var(--powder)' }} />{fmt(deals.lettings)} {plural(deals.lettings, 'letting', 'lettings')}</span>
            </div>
          </div>
          {(deals.sale_value > 0 || deals.rent_value > 0) && (
            <div className="values">
              {deals.sale_value > 0 && (
                <div className="value rise" style={{ animationDelay: '1.9s' }}>
                  <b>{deals.currency || 'AED'} {money(deals.sale_value)}</b>
                  <span>in homes sold</span>
                </div>
              )}
              {deals.rent_value > 0 && (
                <div className="value rise" style={{ animationDelay: '2.05s' }}>
                  <b>{deals.currency || 'AED'} {money(deals.rent_value)}</b>
                  <span>in annual rent</span>
                </div>
              )}
            </div>
          )}
          <p {...rise(2.3)} className="body soft rise">
            {fmt(deals.total)} {plural(deals.total, 'set', 'sets')} of keys. Take a moment, that's worth celebrating.
          </p>
        </div>
      ),
    });
  }

  if (communities.length > 0) {
    const [top, ...rest] = communities;
    const words = top.name.split(' ');
    const half = Math.ceil(words.length / 2);
    cards.push({
      key: 'patch',
      tone: 'sand',
      eyebrow: 'Your patch of the year',
      body: (
        <div className="mid">
          <p className="body rise">The community where you did the most deals.</p>
          <h2 className="display rise" style={{ animationDelay: '.5s', animationDuration: '1s' }}>
            {words.length > 1 ? <>{words.slice(0, half).join(' ')}<br />{words.slice(half).join(' ')}.</> : `${top.name}.`}
          </h2>
          <span {...rise(1.2)} className="lede rise">{fmt(top.deals)} of your {fmt(deals.total)} {plural(deals.total, 'deal', 'deals')}</span>
          {rest.length > 0 && (
            <>
              <div className="rule fillx" style={{ animationDelay: '1.5s' }} />
              <div className="list">
                <span {...rise(1.7)} className="eyebrow rise">Close behind</span>
                {rest.map((c, i) => (
                  <div key={c.name} className="row rise" style={{ animationDelay: `${1.85 + i * 0.15}s` }}>
                    <span className="serif">{c.name}</span>
                    <span className="small">{fmt(c.deals)} {plural(c.deals, 'deal', 'deals')}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ),
    });
  }

  if (standout && months.length === 12) {
    const peak = Math.max(...months, 1);
    const order = months.map((_, i) => i).filter((i) => i !== standout.index);
    cards.push({
      key: 'month',
      tone: 'denim',
      eyebrow: 'Your standout month',
      body: (
        <div className="mid wide">
          <h2 className="display small-display rise">{standout.name} was your month.</h2>
          <span {...rise(0.4)} className="lede rise">
            {fmt(standout.deals)} {plural(standout.deals, 'deal', 'deals')}, your highest monthly total.
          </span>
          <div className="bars" role="img" aria-label={`Deals per month, peaking at ${standout.deals} in ${standout.name}`}>
            {months.map((n, i) => (
              <div
                key={i}
                className={`bar ${i === standout.index ? 'peak' : ''}`}
                style={{
                  height: `${Math.max(2, (n / peak) * 132)}px`,
                  animationDelay: i === standout.index ? '1.7s' : `${0.7 + order.indexOf(i) * 0.06}s`,
                }}
              />
            ))}
          </div>
          <div className="months" aria-hidden="true">
            {'JFMAMJJASOND'.split('').map((m, i) => (
              <span key={i} className={i === standout.index ? 'peak' : ''}>{m}</span>
            ))}
          </div>
        </div>
      ),
    });
  }

  // New joiners: no deal this year and no earlier deal with betterhomes.
  if (!(deals.total > 0) && !(firstDeal && firstDeal.date)) {
    cards.push({
      key: 'newcomer',
      tone: 'sand',
      eyebrow: 'Just getting started',
      body: (
        <div className="mid">
          <h2 className="display small-display rise">Your story with betterhomes is just beginning.</h2>
          <div className="rule fillx" style={{ animationDelay: '.7s' }} />
          <p {...rise(0.9)} className="body rise">
            Every conversation and every viewing this year is the groundwork. We can't wait to hand over your first set of keys together.
          </p>
        </div>
      ),
    });
  }

  const keepStats = [
    enquiries.total > 0 && { value: enquiries.total, label: 'enquiries looked after' },
    viewings.total > 0 && { value: viewings.total, label: 'viewings arranged' },
    listings.total > 0 && { value: listings.total, label: 'listings went live' },
    deals.total > 0 && { value: deals.total, label: 'deals' },
  ].filter(Boolean);
  const keepFacts = [
    communities[0] && ['Top community', communities[0].name],
    standout && ['Standout month', standout.name],
    firstDeal && firstDeal.date && [
      'First deal with us',
      new Date(firstDeal.date).toLocaleString('en-GB', { month: 'long', year: 'numeric', timeZone: 'Asia/Dubai' }),
    ],
  ].filter(Boolean);

  cards.push({
    key: 'keepsake',
    tone: 'mist',
    eyebrow: 'A little keepsake',
    body: (
      <>
        <h2 className="head keep-head rise">Your year. Worth keeping.</h2>
        <div className="keepsake rise" ref={keepsakeRef} style={{ animationDelay: '.3s', animationDuration: '.8s' }}>
          <div className="keep-top">
            <span className="wordmark small-mark">betterhomes</span>
            <span className="eyebrow sand-text">My {year}</span>
          </div>
          <span className="keep-name">{name}</span>
          <div className="grid2 keep-grid">
            {keepStats.map((s) => (
              <div key={s.label} className="keep-stat">
                <span><Count to={s.value} delay={600} /></span>
                <small>{s.label}</small>
              </div>
            ))}
          </div>
          {keepFacts.length > 0 && <div className="rule on-dark" />}
          <div className="facts">
            {keepFacts.map(([label, value]) => (
              <div key={label}><span>{label}</span><span>{value}</span></div>
            ))}
          </div>
          <span className="keep-thanks">Thank you for everything you brought to betterhomes this year.</span>
        </div>
        <button className="cta rise" style={{ animationDelay: '1.2s' }} onClick={onSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save my year'}
        </button>
      </>
    ),
  });

  const actions = [
    next.open_enquiries > 0 && {
      title: `Follow up ${fmt(next.open_enquiries)} ${plural(next.open_enquiries, 'enquiry', 'enquiries')} in progress`,
      note: 'Qualified, viewing or at offer stage',
    },
    next.upcoming_viewings > 0 && {
      title: `See ${fmt(next.upcoming_viewings)} ${plural(next.upcoming_viewings, 'viewing', 'viewings')} coming up`,
      note: 'Already in your diary',
    },
    next.reserved_deals > 0 && {
      title: `Close out ${fmt(next.reserved_deals)} reserved ${plural(next.reserved_deals, 'deal', 'deals')}`,
      note: 'Reserved, waiting to complete',
    },
  ].filter(Boolean);

  cards.push({
    key: 'next',
    tone: 'slate',
    eyebrow: 'Your next chapter',
    body: (
      <>
        <div className="mid wide">
          <h2 className="display small-display rise">What will {year + 1} look like?</h2>
          <p {...rise(0.4)} className="body soft rise">
            {actions.length > 0
              ? 'You already have a head start. Pick up where you left off in Engage.'
              : 'A new goal. A fresh conversation. Your next opportunity starts in Engage.'}
          </p>
          <div className="actions">
            {actions.map((a, i) => (
              <div key={a.title} className={`action rise ${i === 0 ? 'primary' : ''}`} style={{ animationDelay: `${0.8 + i * 0.15}s` }}>
                <span>{a.title}</span>
                <small>{a.note}</small>
              </div>
            ))}
          </div>
        </div>
        <button className="cta ghost rise" style={{ animationDelay: '1.5s' }} onClick={onRestart}>Watch again</button>
      </>
    ),
  });

  return cards;
}

export default function Recap({ name, data, year, onSignOut }) {
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const keepsakeRef = useRef(null);

  const onSave = useCallback(async () => {
    if (!keepsakeRef.current) return;
    setSaving(true);
    try {
      const url = await toPng(keepsakeRef.current, { pixelRatio: 3, cacheBust: true });
      const link = document.createElement('a');
      link.download = `my-${year}-at-betterhomes.png`;
      link.href = url;
      link.click();
    } catch (err) {
      window.alert('We could not save the image on this device. A screenshot works just as well.');
    }
    setSaving(false);
  }, [year]);

  const total = useRef(1);
  const go = useCallback((n) => setIndex(Math.max(0, Math.min(total.current - 1, n))), []);
  const onNext = useCallback(() => setIndex((i) => Math.min(total.current - 1, i + 1)), []);
  const onPrev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const onRestart = useCallback(() => go(0), [go]);

  const cards = useMemo(
    () => buildCards({ name, data, year, onNext, onRestart, onSave, keepsakeRef, saving }),
    [name, data, year, onNext, onRestart, onSave, saving],
  );
  total.current = cards.length;
  const card = cards[Math.min(index, cards.length - 1)];
  const light = card.tone === 'mist' || card.tone === 'sand';

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext, onPrev]);

  return (
    <main className="shell">
      <div className={`stage ${card.tone} ${light ? 'light' : 'dark'}`}>
        <div className="progress" aria-hidden="true">
          {cards.map((c, i) => <div key={c.key} className={i <= index ? 'on' : ''} />)}
        </div>
        <section key={card.key} className="card" aria-live="polite">
          {card.eyebrow && <span className="eyebrow">{card.eyebrow}</span>}
          {card.body}
        </section>
        <button className="nav prev" aria-label="Previous card" onClick={onPrev} />
        <button className="nav next" aria-label="Next card" onClick={onNext} />
        {onSignOut && index === cards.length - 1 && (
          <button className="signout" onClick={onSignOut}>Sign out</button>
        )}
      </div>
    </main>
  );
}
