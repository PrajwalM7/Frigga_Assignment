import {useEffect,useState} from 'react';
import {Users,UserRound,BriefcaseBusiness} from 'lucide-react';
import api,{errorMessage} from '../api';
export default function Team(){
 const [users,setUsers]=useState([]),[items,setItems]=useState([]),[error,setError]=useState('');
 useEffect(()=>{Promise.all([api.get('/users'),api.get('/handovers')]).then(([u,h])=>{setUsers(u.data.users);setItems(h.data.handovers);}).catch(e=>setError(errorMessage(e)));},[]);
 return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">PEOPLE & CAPACITY</span><h1>Team directory</h1><p>Understand who is available and where work is concentrated.</p></div></div>{error&&<div className="alert alert-error">{error}</div>}
 <div className="team-grid">{users.map(u=>{const active=items.filter(h=>h.assignedTo?._id===u._id&&h.status!=='completed');const overdue=active.filter(h=>new Date(h.dueDate)<new Date());return <div className="panel team-card" key={u._id}><div className="team-card-top"><div className="avatar team-avatar">{u.name.slice(0,1)}</div><span className="online-label"><i/> Active</span></div><h3>{u.name}</h3><p>{u.designation} · {u.department}</p><div className="skill-list">{u.skills?.map(s=><span key={s}>{s}</span>)}</div><div className="team-stats"><div><b>{active.length}</b><small>Active work</small></div><div><b className={overdue.length?'danger-text':''}>{overdue.length}</b><small>Overdue</small></div></div></div>})}</div>
 </div>;
}
