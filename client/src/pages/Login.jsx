import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Boxes, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api';
export default function Login() {
  const [email,setEmail] = useState('admin@relaydesk.demo');
  const [password,setPassword] = useState('RelayDesk123!');
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const {login} = useAuth(); const navigate = useNavigate();
  async function submit(e) { e.preventDefault(); setError(''); setBusy(true); try { await login(email,password); navigate('/'); } catch(err) { setError(errorMessage(err)); } finally { setBusy(false); } }
  return <div className="auth-page"><div className="auth-visual"><div className="auth-brand"><Boxes/> relaydesk</div><div className="auth-message"><span className="eyebrow light">WORK CONTINUITY, REIMAGINED</span><h1>Good work<br/>should never<br/><em>get lost.</em></h1><p>Keep every responsibility moving with clear handovers, shared context and accountable teams.</p><div className="auth-proof"><ShieldCheck/><span>Every handover has an owner, a next step and a history.</span></div></div><div className="auth-visual-foot">BUILT FOR TEAMS THAT KEEP THINGS MOVING</div></div>
    <div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><div className="mobile-brand"><Boxes/> relaydesk</div><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your workspace</h2><p className="muted">Pick up where your team left off.</p>{error && <div className="alert alert-error">{error}</div>}
      <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@company.com"/></label>
      <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Enter your password"/></label>
      <button className="button button-primary button-wide" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button>
      <div className="auth-demo"><b>Demo access</b><span>admin@relaydesk.demo</span><span>Password: RelayDesk123!</span></div>
      <p className="auth-switch">New to RelayDesk? <Link to="/register">Create an account</Link></p>
    </form></div></div>;
}
