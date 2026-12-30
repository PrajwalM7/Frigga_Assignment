import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock3, MessageSquare, ShieldAlert, Sparkles, UserCheck, UserRound, Workflow } from 'lucide-react';
import api,{errorMessage} from '../api';
import {Risk,Status} from '../components/Status';
import {useAuth} from '../context/AuthContext';

export default function HandoverDetail(){
 const {id}=useParams(),navigate=useNavigate(),{user}=useAuth();
 const [h,setH]=useState(null),[activities,setActivities]=useState([]),[recs,setRecs]=useState([]),[users,setUsers]=useState([]),[comment,setComment]=useState(''),[reason,setReason]=useState(''),[dep,setDep]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(){try{const [a,b,c,d]=await Promise.all([api.get(`/handovers/${id}`),api.get(`/handovers/${id}/activities`),api.get(`/users/recommendations/${id}`),api.get('/handovers')]);setH(a.data.handover);setActivities(b.data.activities);setRecs(c.data.recommendations);setUsers(d.data.handovers.filter(x=>x._id!==id&&x.status!=='completed'));}catch(e){setError(errorMessage(e));}}
 useEffect(()=>{load();},[id]);
 async function act(fn){setBusy(true);setError('');try{await fn();await load();}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
 if(error&&!h)return <div className="alert alert-error">{error}</div>;if(!h)return <div className="skeleton large"/>;
 const isAssignee=String(h.assignedTo?._id)===String(user?.id);
 const isCreator=String(h.createdBy?._id)===String(user?.id);
 const completeness=h.completeness;
 return <div className="page-stack"><button className="back-link" onClick={()=>navigate('/handovers')}><ArrowLeft size={16}/> All handovers</button>
  {error&&<div className="alert alert-error">{error}</div>}
  <div className="detail-heading"><div><div className="heading-tags"><Status value={h.status}/><span className={`priority priority-${h.priority}`}>{h.priority} priority</span><Risk risk={h.risk}/></div><h1>{h.title}</h1><p>{h.department} · Created by {h.createdBy?.name} · {new Date(h.createdAt).toLocaleString()}</p></div>{isCreator&&<Link className="button button-ghost" to={`/handovers/${id}/edit`}>Edit details</Link>}</div>
  <div className="detail-grid"><div className="detail-main">
    <section className="panel detail-section"><div className="panel-heading"><div><h3>Responsibility context</h3><p>Everything the next owner needs to know</p></div></div><h4>Description</h4><p className="body-copy">{h.description}</p><h4>Current progress</h4><p className="body-copy">{h.currentProgress}</p><h4>Next action</h4><p className="body-copy">{h.nextAction}</p>{h.blockerDetails&&<div className="blocker-callout"><ShieldAlert size={17}/><div><b>Blocker context</b><p>{h.blockerDetails}</p></div></div>}</section>
    <section className="panel detail-section"><div className="panel-heading"><div><h3>Completeness checker</h3><p>Context quality before work changes hands</p></div><div className="score-ring" style={{'--score':`${completeness?.score||0}%`}}><b>{completeness?.score||0}%</b></div></div><div className="check-list">{completeness?.checks?.map(c=><div key={c.key} className={c.ok?'check-ok':'check-missing'}>{c.ok?<CheckCircle2 size={17}/>:<Clock3 size={17}/>}<span>{c.label}</span><b>{c.ok?'Ready':'Missing'}</b></div>)}</div></section>
    <section className="panel detail-section"><div className="panel-heading"><div><h3>Dependencies & blockers</h3><p>Prerequisites that must be completed first</p></div><Workflow size={19}/></div>
      {h.dependencies?.length?h.dependencies.map(d=><div className="dependency-row" key={d._id}><span>{d.title}</span><Status value={d.status}/></div>):<p className="muted">No dependencies linked.</p>}
      {(isCreator||user?.role!=='employee')&&<div className="inline-form"><select value={dep} onChange={e=>setDep(e.target.value)}><option value="">Choose prerequisite…</option>{users.map(x=><option key={x._id} value={x._id}>{x.title}</option>)}</select><button className="button button-secondary button-small" disabled={!dep||busy} onClick={()=>act(()=>api.post(`/handovers/${id}/dependencies`,{dependencyId:dep}))}>Add dependency</button></div>}
    </section>
    <section className="panel detail-section"><div className="panel-heading"><div><h3>Discussion</h3><p>Keep questions and updates in context</p></div><MessageSquare size={18}/></div>
      {h.comments?.map((c,i)=><div className="comment-row" key={i}><div className="avatar small-avatar">{(c.user?.name||'T').slice(0,1)}</div><div><p>{c.message}</p><small>{new Date(c.createdAt).toLocaleString()}</small></div></div>)}
      <div className="comment-compose"><input value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add an update or ask a question…"/><button className="button button-primary button-small" disabled={!comment.trim()||busy} onClick={()=>act(async()=>{await api.post(`/handovers/${id}/comments`,{message:comment});setComment('');})}>Post</button></div>
    </section>
    <section className="panel detail-section"><div className="panel-heading"><div><h3>Activity history</h3><p>Auditable record of important changes</p></div><Clock3 size={18}/></div>
      <div className="timeline">{activities.map(a=><div className="timeline-item" key={a._id}><span className="timeline-dot"/><div><b>{a.actor?.name||'Team member'}</b> <span>{a.action.replace('_',' ')}</span><p>{a.details}</p><small>{new Date(a.createdAt).toLocaleString()}</small></div></div>)}</div>
    </section>
  </div>
  <aside className="detail-side">
    <section className="panel side-card"><h3>Handover status</h3><div className="side-person"><div className="avatar"><UserRound size={17}/></div><div><small>ASSIGNED TO</small><b>{h.assignedTo?.name||'Not assigned'}</b><span>{h.assignedTo?.department||'Choose a team member'}</span></div></div>
      <div className="side-meta"><span>Due date</span><b>{new Date(h.dueDate).toLocaleString()}</b></div><div className="side-meta"><span>Created by</span><b>{h.createdBy?.name}</b></div>
      {isAssignee&&h.status==='pending'&&<div className="action-stack"><button className="button button-primary button-wide" disabled={busy} onClick={()=>act(()=>api.post(`/handovers/${id}/acknowledge`,{decision:'accept'}))}><UserCheck size={16}/> Accept responsibility</button><input value={reason} onChange={e=>setReason(e.target.value)} placeholder="Reason required to reject"/><button className="button button-danger button-wide" disabled={busy||!reason.trim()} onClick={()=>act(()=>api.post(`/handovers/${id}/acknowledge`,{decision:'reject',reason}))}>Reject handover</button><button className="button button-ghost button-wide" disabled={busy} onClick={()=>act(()=>api.post(`/handovers/${id}/acknowledge`,{decision:'clarify',reason}))}>Request clarification</button></div>}
      {isAssignee&&['accepted','blocked'].includes(h.status)&&<button className="button button-primary button-wide" disabled={busy||h.dependencies?.some(d=>d.status!=='completed')} onClick={()=>act(()=>api.post(`/handovers/${id}/complete`))}><CheckCircle2 size={16}/> Mark completed</button>}
    </section>
    <section className="panel side-card"><div className="panel-heading"><h3>Risk assessment</h3><ShieldAlert size={18}/></div><div className={`risk-score risk-${h.risk?.level}`}><b>{h.risk?.score}</b><span>/ 100</span><small>{h.risk?.level} risk</small></div><p className="muted">Rule-based score using priority, deadline, ownership, acknowledgement and context completeness.</p></section>
    <section className="panel side-card"><div className="panel-heading"><h3>Assignee suggestions</h3><Sparkles size={17}/></div><p className="muted">Ranked by department fit, skill match and active workload.</p>{recs.map(r=><div className="recommend-row" key={r.user._id}><div className="avatar small-avatar">{r.user.name.slice(0,1)}</div><div><b>{r.user.name}</b><small>{r.reasons.join(' · ')}</small></div><strong>{r.score}</strong><button title="Assign this person" className="assign-mini" onClick={()=>act(()=>api.post(`/handovers/${id}/assign`,{assignedTo:r.user._id}))}>Assign</button></div>)}</section>
  </aside></div>
 </div>;
}
