import { useEffect, useState } from 'react';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Calculator, Coins, Gauge, Globe2, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading';
import StatCard from '../components/StatCard';
import { Loading, ErrorMessage } from '../components/StatusMessage';
import { getCryptoTickers } from '../services/cryptoAPI';
import { getRate } from '../services/currencyAPI';
import { moneyFormat, numberFormat } from '../utils/format';
import { usePersistentState } from '../hooks/usePersistentState';

const tools=[
  {to:'/scientific',icon:Calculator,title:'Scientific calculator',text:'Advanced mathematical operations, functions and precision tools.',tone:'blue'},
  {to:'/engineering',icon:Gauge,title:'Engineering calculator',text:'Electrical, mechanical, geometry and unit conversion tools.',tone:'teal'},
  {to:'/currency',icon:Globe2,title:'Currency calculator',text:'Convert supported world currencies using reference exchange rates.',tone:'violet'},
  {to:'/crypto',icon:Coins,title:'Crypto calculator',text:'Explore cryptocurrency prices and convert between assets.',tone:'orange'}
];

export default function Dashboard(){
  const [crypto,setCrypto]=useState([]); const [fx,setFx]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(''); const [history]=usePersistentState('vexora_history',[]);
  const load=async()=>{setLoading(true);setError('');try{const [coins,rate]=await Promise.allSettled([getCryptoTickers(),getRate('USD','NGN')]);if(coins.status==='fulfilled')setCrypto(coins.value.filter(c=>['btc-bitcoin','eth-ethereum','usdt-tether','bnb-binance-coin','sol-solana'].includes(c.id)).slice(0,5));else setError(coins.reason.message);if(rate.status==='fulfilled')setFx(rate.value);}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  return <div className="dashboard-page">
    <div className="welcome-banner"><div className="welcome-copy"><div className="welcome-kicker"><Sparkles size={14}/> YOUR CALCULATION WORKSPACE</div><h1>Clarity in every <span>calculation.</span></h1><p>Convert currencies, explore crypto markets and solve scientific or engineering problems — all in one place.</p><div className="welcome-actions"><Link to="/currency" className="button-primary">Start converting <ArrowRight size={16}/></Link><Link to="/about" className="button-quiet">Explore VEXORA</Link></div></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><Activity size={39}/></div><div className="float-chip chip-one">USD / NGN</div><div className="float-chip chip-two">BTC ↗</div><div className="float-chip chip-three">Σ  ∫  √</div></div></div>
    <SectionHeading eyebrow="OVERVIEW" title="Your workspace at a glance" description="Quick access to the tools and market information you need." action={<button className="button-secondary" onClick={load}><RefreshCw size={15}/> Refresh data</button>}/>
    <div className="stats-grid"><StatCard icon={Globe2} label="USD / NGN reference rate" value={fx?numberFormat(fx.rate,4):'—'} note={fx?`Source date: ${fx.date}`:'Waiting for currency data'} tone="blue"/><StatCard icon={Coins} label="Crypto assets tracked" value={crypto.length?crypto.length.toString():'—'} note="Selected popular assets" tone="teal"/><StatCard icon={Calculator} label="Calculation tools" value="4" note="Scientific, engineering and conversion" tone="violet"/><StatCard icon={Activity} label="Recent calculations" value={history.length.toString()} note="Saved on this device" tone="orange"/></div>
    <div className="content-grid dashboard-content"><section><div className="block-title-row"><div><div className="eyebrow">TOOLS</div><h2>Explore your calculators</h2></div><span className="subtle-count">04 tools</span></div><div className="tool-grid">{tools.map(({to,icon:Icon,title,text,tone})=><Link className="tool-card" to={to} key={to}><div className={`tool-icon ${tone}`}><Icon size={21}/></div><h3>{title}</h3><p>{text}</p><span className="tool-link">Open tool <ArrowRight size={15}/></span></Link>)}</div></section>
      <aside className="panel market-panel"><div className="panel-head"><div><div className="eyebrow">MARKET SNAPSHOT</div><h3>Popular crypto assets</h3><p>USD reference prices from CoinPaprika.</p></div><Link to="/crypto" className="icon-link"><ArrowRight size={17}/></Link></div>{loading?<Loading label="Fetching market data..."/>:error&&crypto.length===0?<ErrorMessage message={error} onRetry={load}/>:<div className="asset-list">{crypto.map((coin)=>{const q=coin.quotes?.USD;const positive=(q?.percent_change_24h||0)>=0;return <div className="asset-row" key={coin.id}><div className="coin-avatar">{coin.symbol?.slice(0,1)}</div><div className="asset-name"><strong>{coin.name}</strong><span>{coin.symbol}</span></div><div className="asset-price"><strong>{q?moneyFormat(q.price,'USD'):'Unavailable'}</strong><span className={positive?'positive':'negative'}>{q?.percent_change_24h!=null?`${positive?'+':''}${q.percent_change_24h.toFixed(2)}%`:'—'} <>{positive?<ArrowUpRight size={12}/>:<ArrowDownRight size={12}/>}</></span></div></div>})}</div>}<div className="data-footnote">Market data may be delayed and is for information only.</div></aside></div>
    <div className="bottom-note"><div className="note-icon"><Activity size={18}/></div><div><strong>Reference data, clearly presented.</strong><p>Currency and cryptocurrency values come from external data providers. Availability and update frequency depend on each provider.</p></div><Link to="/about">Learn more <ArrowRight size={14}/></Link></div>
  </div>;
}
