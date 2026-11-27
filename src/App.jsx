import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import ScientificCalculator from './pages/ScientificCalculator';
import EngineeringCalculator from './pages/EngineeringCalculator';
import CurrencyCalculator from './pages/CurrencyCalculator';
import CryptoCalculator from './pages/CryptoCalculator';

function initialTheme() {
  try { const saved = localStorage.getItem('vexora_theme'); if (saved) return JSON.parse(saved); }
  catch { /* ignore invalid saved preference */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme,setTheme] = useState(initialTheme);
  useEffect(() => { document.documentElement.dataset.theme=theme; localStorage.setItem('vexora_theme',JSON.stringify(theme)); },[theme]);
  return <Routes><Route element={<Layout theme={theme} setTheme={setTheme}/> }>
    <Route index element={<Dashboard/>}/><Route path="about" element={<About/>}/><Route path="scientific" element={<ScientificCalculator/>}/><Route path="engineering" element={<EngineeringCalculator/>}/><Route path="currency" element={<CurrencyCalculator/>}/><Route path="crypto" element={<CryptoCalculator/>}/><Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes>;
}
