import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, ClipboardList } from 'lucide-react';
import api, { errorMessage } from '../api';
import { Risk, Status } from '../components/Status';
export default function Handovers() {
  const [items,setItems]=useState([]),[search,setSearch]=useState(''),[status,setStatus]=useState(''),[error,setError]=useState('');
  async function load(){try{const {data}=await api.get('/handovers',{params:{search,status}});setItems(data.handovers);}catch(e){setError(errorMessage(e));}}
  useEffect(()=>{const t=setTimeout(load,250);return()=>clearTimeout(t);},[search,status]);
  return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">RESPONSIBILITY TRANSFERS</span><h1>Handovers</h1><p>Every open loop, clearly owned and accounted for.</p></div><Link to="/handovers/new" className="button button-primary"><Plus size={17}/> New handover</Link></div>
    <section className="panel"><div className="filter-bar"><div className="search-box"><Search size={17}/><input placeholder="Search responsibilities…" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="select-wrap"><SlidersHorizontal size={16}/><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['pending','accepted','in_progress','blocked','completed','rejected'].map(s=><option key={s} value={s}>{s.replace('_',' ')}</option>)}</select></div><span className="result-count">{items.length} results</span></div>
      {error&&<div className="alert alert-error">{error}</div>}
      {items.length?<div className="table-wrap"><table><thead><tr><th>RESPONSIBILITY</th><th>CREATED BY</th><th>ASSIGNED TO</th><th>STATUS</th><th>COMPLETENESS</th><th>RISK</th></tr></thead><tbody>{items.map(h=><tr key={h._id}><td><Link className="table-title" to={`/handovers/${h._id}`}>{h.title}</Link><small>{h.department} · {h.priority}</small></td><td>{h.createdBy?.name}</td><td>{h.assignedTo?.name||<span className="muted">Unassigned</span>}</td><td><Status value={h.status}/></td><td><div className="mini-progress"><span style={{width:`${h.completeness?.score||0}%`}}/></div><small>{h.completeness?.score||0}% complete</small></td><td><Risk risk={h.risk}/></td></tr>)}</tbody></table></div>:<div className="empty-state"><ClipboardList/><b>No matching handovers</b><span>Try changing your filters or create a new handover.</span><Link to="/handovers/new" className="button button-primary">Create handover</Link></div>}
    </section>
  </div>;
}
