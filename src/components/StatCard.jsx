import { motion } from 'framer-motion';
export default function StatCard({ icon: Icon, label, value, note, tone='blue' }) {
  return <motion.div className="stat-card" whileHover={{y:-3}} transition={{duration:.18}}><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></motion.div>;
}
