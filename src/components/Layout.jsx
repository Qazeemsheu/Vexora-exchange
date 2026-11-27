import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowLeftRight, Calculator, ChevronLeft, ChevronRight, Coins, Gauge, Info, LayoutDashboard, Menu, Moon, Sun, X } from 'lucide-react';
import { usePersistentState } from '../hooks/usePersistentState';

const links = [
  { to: '/about', label: 'About Us', icon: Info },
  { to: '/scientific', label: 'Scientific Calculator', icon: Calculator },
  { to: '/engineering', label: 'Engineering Calculator', icon: Gauge },
  { to: '/currency', label: 'Currency Calculator', icon: ArrowLeftRight },
  { to: '/crypto', label: 'Crypto Calculator', icon: Coins }
];

export default function Layout({ theme, setTheme }) {
  const [collapsed, setCollapsed] = usePersistentState('vexora_sidebar_collapsed', false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const page = links.find((link) => link.to === location.pathname)?.label || 'Overview';
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const sidebar = <>
    <div className="brand-row">
      <NavLink to="/" className="brand-home" onClick={() => setMobileOpen(false)}><div className="brand-mark"><Activity size={22} strokeWidth={2.5}/></div>{!collapsed && <div className="brand-copy"><strong>VEXORA</strong><span>EXCHANGE</span></div>}</NavLink>
      <button className="icon-button sidebar-collapse" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar">{collapsed ? <ChevronRight size={17}/> : <ChevronLeft size={17}/>}</button>
    </div>
    <div className="nav-label">WORKSPACE</div>
    <nav className="side-nav">
      {links.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} end={to==='/'} onClick={() => setMobileOpen(false)} className={({isActive}) => `nav-link ${isActive?'active':''}`} title={collapsed?label:undefined}>
        <Icon size={19}/>{!collapsed && <span>{label}</span>}{!collapsed && to==='/' && <span className="nav-dot"/>}
      </NavLink>)}
    </nav>
    {!collapsed && <div className="sidebar-bottom"><div className="sidebar-promo"><div className="promo-icon"><Activity size={18}/></div><strong>Calculate smarter.</strong><p>One workspace for financial, scientific and engineering calculations.</p></div><div className="sidebar-version">VEXORA EXCHANGE <span>v1.0</span></div></div>}
  </>;

  return <div className={`app-shell ${collapsed?'sidebar-is-collapsed':''}`}>
    <aside className="desktop-sidebar">{sidebar}</aside>
    <AnimatePresence>{mobileOpen && <><motion.div className="mobile-scrim" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setMobileOpen(false)}/><motion.aside className="mobile-sidebar" initial={{x:-320}} animate={{x:0}} exit={{x:-320}} transition={{type:'spring',damping:28}}><button className="icon-button mobile-close" onClick={()=>setMobileOpen(false)}><X size={20}/></button>{sidebar}</motion.aside></>}</AnimatePresence>
    <div className="main-shell">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={()=>{setCollapsed(false);setMobileOpen(true)}} aria-label="Open navigation"><Menu size={21}/></button><div><div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div><div className="topbar-title">{page}</div></div></div><div className="topbar-actions"><div className="live-pill"><span/> Data tools ready</div><button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}<span>{theme==='dark'?'Light mode':'Dark mode'}</span></button></div></header>
      <main className="page-area"><AnimatePresence mode="wait"><motion.div key={location.pathname} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-7}} transition={{duration:.2}}><Outlet/></motion.div></AnimatePresence></main>
      <footer className="app-footer"><span>© {new Date().getFullYear()} VEXORA EXCHANGE</span><span>Tools for clear, confident calculations.</span></footer>
    </div>
  </div>;
}
