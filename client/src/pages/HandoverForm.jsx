import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CircleAlert, Sparkles } from 'lucide-react';
import api, { errorMessage } from '../api';
const initial={title:'',description:'',currentProgress:'',nextAction:'',department:'Engineering',priority:'medium',dueDate:'',blockerDetails:'',tags:''};
export default function HandoverForm(){
  const [form,setForm]=useState(initial),[error,setError]=useState(''),[busy,setBusy]=useState(false),[preview,setPreview]=useState(null);
  const navigate=useNavigate();const {id}=useParams();
  useEffect(()=>{if(id)api.get(`/handovers/${id}`).then(({data})=>{const h=data.handover;setForm({...h,dueDate:new Date(h.dueDate).toISOString().slice(0,16),tags:(h.tags||[]).join(', ')});}).catch(e=>setError(errorMessage(e)));},[id]);
  const change=e=>{setForm({...form,[e.target.name]:e.target.value});setPreview(null);};
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{const payload={...form,tags:form.tags.split(',').map(s=>s.trim()).filter(Boolean),dueDate:new Date(form.dueDate).toISOString()};const {data}=id?await api.patch(`/handovers/${id}`,payload):await api.post('/handovers',payload);navigate(`/handovers/${data.handover._id}`);}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
  async function check(){try{const {data}=await api.post('/handovers', {...form,dueDate:new Date(form.dueDate).toISOString(),tags:form.tags.split(',')});navigate(`/handovers/${data.handover._id}`);}catch(e){setError(errorMessage(e));}}
  return <div className="page-stack narrow"><button className="back-link" onClick={()=>navigate(-1)}><ArrowLeft size={16}/> Back</button><div className="page-heading"><div><span className="eyebrow">WORK TRANSFER</span><h1>{id?'Edit handover':'Create a handover'}</h1><p>Give the next owner enough context to move work forward.</p></div></div>
    <form className="panel form-panel" onSubmit={submit}>{error&&<div className="alert alert-error">{error}</div>}
      <div className="section-kicker">01 / THE RESPONSIBILITY</div>
      <label>Handover title <input name="title" value={form.title} onChange={change} maxLength="140" required placeholder="e.g. Resolve payment gateway timeout"/></label>
      <label>Description <textarea name="description" value={form.description} onChange={change} required rows="3" maxLength="3000" placeholder="What is this responsibility about?"/></label>
      <label>Current progress <textarea name="currentProgress" value={form.currentProgress} onChange={change} required rows="3" maxLength="2000" placeholder="What has been completed so far?"/></label>
      <label>Next action <textarea name="nextAction" value={form.nextAction} onChange={change} required rows="2" maxLength="1000" placeholder="What should the next owner do?"/></label>
      <div className="section-kicker section-spaced">02 / OWNERSHIP & TIMING</div>
      <div className="form-grid"><label>Department<input name="department" value={form.department} onChange={change} required/></label><label>Priority<select name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label></div>
      <label>Due date and time<input type="datetime-local" name="dueDate" value={form.dueDate} onChange={change} required min={new Date().toISOString().slice(0,16)}/></label>
      <label>Skills / tags <input name="tags" value={form.tags} onChange={change} placeholder="api, deployment, support"/></label>
      <label>Blockers or dependencies <textarea name="blockerDetails" value={form.blockerDetails} onChange={change} rows="2" placeholder="Mention anything that could prevent progress, or leave blank."/></label>
      <div className="completeness-hint"><Sparkles size={17}/><span><b>Completeness check</b><small>RelayDesk checks context, progress, next action, deadline and blocker notes when you save.</small></span></div>
      <div className="form-actions"><button type="button" className="button button-ghost" onClick={()=>navigate(-1)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy?'Saving…':id?'Save changes':'Create handover'}</button></div>
    </form>
  </div>;
}
