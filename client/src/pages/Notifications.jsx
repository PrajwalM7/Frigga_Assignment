import {useEffect,useState} from 'react';
import {Bell,Check} from 'lucide-react';
import {Link} from 'react-router-dom';
import api,{errorMessage} from '../api';
export default function Notifications(){
 const [items,setItems]=useState([]),[error,setError]=useState('');
 async function load(){try{const {data}=await api.get('/notifications');setItems(data.notifications);}catch(e){setError(errorMessage(e));}}
 useEffect(()=>{load();},[]);
 async function read(id){await api.patch(`/notifications/${id}/read`);load();}
 return <div className="page-stack"><div className="page-heading"><div><span className="eyebrow">WORKSPACE UPDATES</span><h1>Notifications</h1><p>Assignments, acknowledgements and important activity.</p></div></div>{error&&<div className="alert alert-error">{error}</div>}<section className="panel notification-list">{items.length?items.map(n=><div className={`notification-row ${n.readAt?'read':''}`} key={n._id}><div className="notification-icon"><Bell size={17}/></div><div className="notification-copy"><b>{n.message}</b><small>{n.type} · {new Date(n.createdAt).toLocaleString()}</small>{n.handover&&<Link to={`/handovers/${n.handover._id}`}>{n.handover.title}</Link>}</div>{!n.readAt&&<button className="icon-button" title="Mark as read" onClick={()=>read(n._id)}><Check size={17}/></button>}</div>):<div className="empty-state"><Bell/><b>You're all caught up</b><span>New updates will appear here.</span></div>}</section></div>;
}
