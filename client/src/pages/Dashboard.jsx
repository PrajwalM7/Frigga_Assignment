import { useEffect, useState } from 'react';
import { ArrowUpRight, AlertTriangle, CheckCircle2, Clock3, Layers3, Plus, ShieldAlert, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import api, { errorMessage } from '../api';
import { Risk, Status } from '../components/Status';

export default function Dashboard() {
  const [data,setData]=useState(null); const [handovers,setHandovers]=useState([]); const [error,setError]=useState('');
  useEffect(()=>{Promise.all([api.get('/analytics/overview'),api.get('/handovers')]).then(([a,h])=>{setData(a.data);setHandovers(h.data.handovers.slice(0,6));}).catch(e=>setError(errorMessage(e)));},[]);
  if(error)return <div className="alert alert-error">{error}</div>;
  if(!data)return <div className="skeleton large"/>;
  const c=data.counts;
  const cards=[
    {label:'Total handovers',value:c.total,icon:Layers3,tone:'blue',sub:'Across your workspace'},
    {label:'Awaiting action',value:c.pending,icon:Clock3,tone:'amber',sub:'Need acknowledgement'},
    {label:'High-risk items',value:c.highRisk,icon:ShieldAlert,tone:'red',sub:'Require attention'},
    {label:'Completed',value:c.completed,icon:CheckCircle2,tone:'green',sub:'Successfully handed over'}
  ];
  const chart=[{name:'Pending',value:c.pending},{name:'In progress',value:c.in_progress},{name:'Blocked',value:c.blocked},{name:'Completed',value:c.completed},{name:'Rejected',value:c.rejected}].filter(x=>x.value);
  const colors=['#e9a23b','#6288d8','#dc6b67','#37a887','#9a91ad'];
  return <div className="page-stack">
    <div className="page-heading"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>Operations overview</h1><p>Here’s what’s moving, what’s waiting and what needs attention.</p></div><Link className="button button-primary" to="/handovers/new"><Plus size={17}/> Create handover</Link></div>
    <div className="stat-grid">{cards.map(({label,value,icon:Icon,tone,sub})=><div className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div>)}</div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><div className="panel-heading"><div><h3>Handover status</h3><p>Current workload distribution</p></div><Link to="/analytics" className="text-link">Full analytics <ArrowUpRight size={15}/></Link></div>
        {chart.length?<div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chart}><defs><linearGradient id="statusFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6689d6" stopOpacity={.22}/><stop offset="100%" stopColor="#6689d6" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4"/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{fontSize:11,fill:'#8993a3'}}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{fontSize:11,fill:'#8993a3'}}/><Tooltip/><Area type="monotone" dataKey="value" stroke="#6689d6" strokeWidth={2.5} fill="url(#statusFill)"/></AreaChart></ResponsiveContainer></div>:<div className="empty-state">No handover activity yet.</div>}
      </section>
      <section className="panel risk-panel"><div className="panel-heading"><div><h3>Operational pulse</h3><p>Items that need attention</p></div><div className="panel-icon"><AlertTriangle size={18}/></div></div>
        <div className="pulse-item"><span className="pulse-dot red"/><span>Overdue handovers</span><b>{c.overdue}</b></div><div className="pulse-item"><span className="pulse-dot amber"/><span>Blocked responsibilities</span><b>{c.blocked}</b></div><div className="pulse-item"><span className="pulse-dot blue"/><span>High-risk handovers</span><b>{c.highRisk}</b></div>
        <div className="pulse-footer"><ShieldAlert size={16}/> Risk scores update from live handover data.</div>
      </section>
    </div>
    <section className="panel"><div className="panel-heading"><div><h3>Recent handovers</h3><p>Latest responsibility transfers across your team</p></div><Link to="/handovers" className="text-link">View all <ArrowUpRight size={15}/></Link></div>
      {handovers.length?<div className="table-wrap"><table><thead><tr><th>RESPONSIBILITY</th><th>OWNER</th><th>STATUS</th><th>RISK</th><th>DUE DATE</th></tr></thead><tbody>{handovers.map(h=><tr key={h._id}><td><Link className="table-title" to={`/handovers/${h._id}`}>{h.title}</Link><small>{h.department} · {h.priority} priority</small></td><td>{h.assignedTo?.name||'Unassigned'}</td><td><Status value={h.status}/></td><td><Risk risk={h.risk}/></td><td>{new Date(h.dueDate).toLocaleDateString()}</td></tr>)}</tbody></table></div>:<div className="empty-state"><Layers3/><b>No handovers yet</b><span>Create your first responsibility handover.</span><Link to="/handovers/new" className="button button-primary">Create handover</Link></div>}
    </section>
  </div>;
}
