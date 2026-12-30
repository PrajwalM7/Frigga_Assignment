import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, Bell, Boxes, ChartNoAxesCombined, ClipboardList, LogOut, Plus, Settings2, ShieldCheck, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import api from '../api';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  useEffect(() => { api.get('/notifications').then(r => setUnread(r.data.unread)).catch(() => {}); }, []);
  const links = [
    { to: '/', label: 'Overview', icon: ChartNoAxesCombined },
    { to: '/handovers', label: 'Handovers', icon: ClipboardList },
    { to: '/team', label: 'Team & capacity', icon: Users },
    { to: '/analytics', label: 'Analytics', icon: Activity }
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Boxes size={21}/></div><span>relay<span className="brand-light">desk</span><small>WORK CONTINUITY</small></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{links.map(({to,label,icon:Icon}) => <NavLink end={to === '/'} key={to} to={to} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom">
        <div className="security-note"><ShieldCheck size={17}/><span><b>Workspace protected</b><small>Activity tracking enabled</small></span></div>
        <button className="profile-row" onClick={() => { logout(); navigate('/login'); }}>
          <div className="avatar">{user?.name?.slice(0,1)?.toUpperCase() || 'U'}</div>
          <span className="profile-info"><b>{user?.name}</b><small>{user?.role} · {user?.department}</small></span><LogOut size={16}/>
        </button>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div><span className="eyebrow">OPERATIONS WORKSPACE</span><div className="topbar-title">Good to see you, {user?.name?.split(' ')[0]}</div></div>
        <div className="top-actions"><button className="icon-button" title={`${unread} unread notifications`} onClick={() => navigate('/notifications')}><Bell size={18}/>{unread > 0 && <i className="notification-dot"/>}</button><button className="button button-primary button-small" onClick={() => navigate('/handovers/new')}><Plus size={16}/> New handover</button></div>
      </header>
      <div className="page-content"><Outlet/></div>
      <footer className="footer">RelayDesk <span>·</span> Keep work moving, even when people change.</footer>
    </main>
  </div>;
}
