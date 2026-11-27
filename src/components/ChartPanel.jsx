import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);
export default function ChartPanel({ title, subtitle, labels=[], values=[], color='#16a6a1' }) {
  const data = { labels, datasets: [{ data: values, borderColor: color, backgroundColor: `${color}18`, fill: true, tension: .36, pointRadius: 2, pointHoverRadius: 5, borderWidth: 2 }] };
  const options = { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false},tooltip:{displayColors:false}}, scales:{x:{grid:{display:false},ticks:{color:'var(--muted)',maxTicksLimit:6}},y:{grid:{color:'var(--line)'},ticks:{color:'var(--muted)',maxTicksLimit:5}}} };
  return <div className="panel chart-panel"><div className="panel-head"><div><h3>{title}</h3><p>{subtitle}</p></div><span className="chart-tag">Historical</span></div>{values.length ? <div className="chart-wrap"><Line data={data} options={options}/></div> : <div className="chart-empty">Historical data will appear when available.</div>}</div>;
}
