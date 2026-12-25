'use client';

import React, { useRef, useState } from 'react';
import {
  Activity, ArrowUpRight, ChevronUp, CircleCheck, CreditCard, LogOut,
  RefreshCw, Upload, Wifi, X, Zap,
} from 'lucide-react';
import type { DashboardData, StatusStats } from '../types';
import './merchant.css';

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const amount = (n?: number) => n == null ? '—' : rupees.format(n);
const count = (n?: number) => n == null ? '—' : number.format(n);
const percent = (n?: number) => n == null ? '—' : number.format(n) + '%';

export interface MerchantControls {
  name?: string;
  status?: StatusStats;
  loading?: boolean;
  error?: string | null;
  notice?: string | null;
  onUpload?: React.ChangeEventHandler<HTMLInputElement>;
  onLogout?: () => void;
  onRefreshData?: () => void;
  bankUrl?: string;
}

type Destination = 'overview' | 'recovery' | 'automations' | 'customers' | 'performance' | 'agent' | 'recoveries' | 'settings';
const links: [Destination, string][] = [
  ['overview', 'Overview'], ['recovery', 'Recovery'], ['customers', 'Customers'],
  ['automations', 'Automations'], ['performance', 'Performance'],
  ['agent', 'AI voice agent'], ['recoveries', 'Recovery checkout'], ['settings', 'Testing & logs'],
];

export function MerchantNav({ active, go, controls, bankDemo }: {
  active: string; go: (to: Destination) => void; controls: MerchantControls; bankDemo?: () => void;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);
  const open = () => { menu.current?.showModal(); setExpanded(true); };
  const close = () => menu.current?.close();
  const navigate = (id: Destination) => { close(); go(id); };
  const buttons = (items: typeof links, drawer = false) => items.map(([id, label]) =>
    <button key={id} id={drawer ? 'drawer-' + id : 'merchant-nav-' + id}
      aria-current={id === active ? 'page' : undefined} onClick={() => navigate(id)}>{label}</button>);
  return <>
    <header className="rl-bar">
      <div className="rl-width">
        <button className="rl-brand" onClick={() => go('overview')} aria-label="Relay overview">Relay</button>
        <nav aria-label="Merchant navigation">{buttons(links.slice(0, 5))}</nav>
        <div className="rl-actions">
          {controls.onUpload && <>
            <input hidden type="file" accept=".csv" ref={file} onChange={event => {
              controls.onUpload?.(event);
              event.currentTarget.value = '';
            }} />
            <button className="rl-upload" id="header-upload-csv" onClick={() => file.current?.click()}>
              <Upload size={16} /> Upload CSV
            </button>
          </>}
          <button className="rl-black" aria-expanded={expanded} aria-controls="rl-menu" onClick={open}>Menu <ChevronUp size={16}/></button>
        </div>
      </div>
    </header>
    <dialog className="rl-drawer" id="rl-menu" ref={menu} onClose={() => setExpanded(false)} aria-label="Merchant menu">
      <div className="rl-width">
        <button className="rl-brand" onClick={() => navigate('overview')}>Relay</button>
        <button className="rl-black" onClick={close}>Close <X size={16}/></button>
      </div>
      <nav aria-label="All merchant tools">
        {buttons(links, true)}
        {bankDemo && <button onClick={() => { close(); bankDemo(); }}>Bank gateway demo</button>}
      </nav>
      <footer className="rl-width">
        <span>{controls.name || 'Merchant'}</span>
        {controls.bankUrl && <><a href={controls.bankUrl} target="_blank" rel="noopener noreferrer">Bank app</a><a href="/pay" target="_blank" rel="noopener noreferrer">Customer pay</a></>}
        {controls.onLogout && <button id="btn-signout" onClick={controls.onLogout}><LogOut size={16}/> Sign out</button>}
      </footer>
    </dialog>
    {(controls.notice || controls.error) && <p className="rl-notice" role="status">
      {controls.notice} {controls.error}
      {controls.error && <button onClick={controls.onRefreshData} disabled={controls.loading}>Try again</button>}
    </p>}
  </>;
}

function CardArt({ side }: { side: 'left' | 'right' }) {
  return <div className={'rl-float rl-' + side} aria-hidden="true">
    <div className="rl-plastic">
      <div><em>Relay</em><Wifi size={24} /></div>
      <span className="rl-chip" />
      <div><span>•••• &nbsp;{side === 'left' ? '4820' : '0936'}</span><i /></div>
    </div>
  </div>;
}

function HeroArt() {
  return <div className="rl-art" aria-hidden="true">
    {['left', 'right', 'top'].map(side =>
      <div key={side} className={'rl-lines rl-' + side}>
        {Array.from({length: 20}, (_, i) =>
          <i key={i} style={{'--size': 60 + i * 10 + 'px', animationDelay: i * .25 + 's'} as React.CSSProperties}/>)}
      </div>)}
    <CardArt side="left"/><CardArt side="right"/>
  </div>;
}

export default function MerchantOverview({ dashboard: data, controls, go }: {
  dashboard?: DashboardData; controls: MerchantControls; go: (to: Destination) => void;
}) {
  const metrics = data?.primary_metrics;
  const totals = data?.summary;
  const recovered = data?.recovery_metrics.total_recovered;
  const states = [
    ['Successful', totals?.successful_transactions, controls.status?.success?.total_amount],
    ['Failed', totals?.failed_transactions, metrics?.total_failed_amount],
    ['Pending', totals?.pending_transactions, controls.status?.pending?.total_amount],
  ] as const;
  const cards = [
    {label: 'Revenue recovered', value: amount(recovered), icon: CircleCheck, action: 'performance', detail: 'View performance'},
    {label: 'Revenue at risk', value: amount(metrics?.total_revenue_at_risk), icon: CreditCard, action: 'recovery', detail: 'Review failures'},
    {label: 'Recovery rate', value: percent(metrics?.recovery_rate), icon: Activity, action: 'automations', detail: 'Manage automations'},
  ] as const;
  return <>
    <section className="rl-hero">
      <HeroArt/>
      <h1>Recover revenue<br/><em>on autopilot.</em></h1>
      <p>{metrics && metrics.total_failed_payments > 0
        ? <>You’ve recovered <strong>{amount(recovered)}</strong> of {amount(metrics.total_failed_amount)} across {count(metrics.total_failed_payments)} failed {metrics.total_failed_payments === 1 ? 'payment' : 'payments'}.</>
        : data && totals?.total_transactions ? 'No failed payments in this dataset.'
        : 'Track failed payments, schedule retries and help customers complete checkout.'}</p>
      <div className="rl-ctas">
        <button className="rl-black" onClick={() => go('recovery')}>Review payments <ArrowUpRight size={17}/></button>
        <button className="rl-white" onClick={() => go('automations')}><Zap size={17}/> Automations</button>
      </div>
    </section>
    <section className="rl-width rl-overview" aria-busy={controls.loading}>
      <div className="rl-section-head">
        <h2>Payment overview</h2>
        <button disabled={controls.loading} onClick={controls.onRefreshData} aria-label="Refresh payment data">
          <RefreshCw size={15}/>{controls.loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
      <div className="rl-metrics">
        {cards.map(({label, value, action, icon: Icon, detail}) =>
          <button key={action} onClick={() => go(action)}>
            <span><Icon size={18}/>{label}</span>
            <strong>{value}</strong>
            <small>{detail}<ArrowUpRight size={15}/></small>
          </button>)}
      </div>
      {totals && <div className="rl-breakdown">
        <h2>Payment status</h2>
        <p>{count(totals.total_transactions)} transactions · {amount(totals.total_amount)}</p>
        {states.map(([label, n, sum]) => <div className="rl-state" key={label}>
          <span>{label}</span>
          <span className="rl-meter" aria-hidden="true"><i style={{ width: (totals.total_transactions ? (n || 0) / totals.total_transactions * 100 : 0) + '%' }}/></span>
          <span>{count(n)}</span>
          <strong>{amount(n === 0 ? 0 : sum)}</strong>
        </div>)}
      </div>}
      {data?.recommendations?.map(item => <article key={item.title} className="rl-tip">
        <h3>{item.title}</h3><p>{item.description}</p>
        <button onClick={() => go('recovery')}>Review strategy <ArrowUpRight size={16}/></button>
      </article>)}
    </section>
  </>;
}
