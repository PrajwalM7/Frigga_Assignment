import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Boxes } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api';
export default function Register() {
  const [form,setForm] = useState({name:'',email:'',password:'',department:'Engineering',designation:'Team Member',skills:''});
  const [error,setError] = useState(''); const [busy,setBusy] = useState(false);
  const {register} = useAuth(); const navigate=useNavigate();
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{await register({...form,skills:form.skills.split(',').map(s=>s.trim()).filter(Boolean)});navigate('/');}catch(err){setError(errorMessage(err));}finally{setBusy(false);}}
  return <div className="auth-page"><div className="auth-visual"><div className="auth-brand"><Boxes/> relaydesk</div><div className="auth-message"><span className="eyebrow light">A CLEARER WAY TO HAND OVER</span><h1>Move work<br/>forward.<br/><em>Together.</em></h1><p>Join your team workspace and make every handover count.</p></div><div className="auth-visual-foot">BUILT FOR TEAMS THAT KEEP THINGS MOVING</div></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><div className="mobile-brand"><Boxes/> relaydesk</div><span className="eyebrow">GET STARTED</span><h2>Create your account</h2><p className="muted">Set up your RelayDesk profile.</p>{error&&<div className="alert alert-error">{error}</div>}
    <label>Full name<input name="name" value={form.name} onChange={change} required maxLength="80"/></label><label>Work email<input name="email" type="email" value={form.email} onChange={change} required/></label><label>Password<input name="password" type="password" value={form.password} onChange={change} minLength="8" required/></label>
    <div className="form-grid"><label>Department<input name="department" value={form.department} onChange={change} required/></label><label>Designation<input name="designation" value={form.designation} onChange={change}/></label></div>
    <label>Skills <span className="muted inline-hint">(comma separated)</span><input name="skills" value={form.skills} onChange={change} placeholder="React, API, support"/></label>
    <button className="button button-primary button-wide" disabled={busy}>{busy?'Creating…':'Create account'}</button><p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </form></div></div>;
}
