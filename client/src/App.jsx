import { Routes, Route, Navigate } from 'react-router-dom';
import Protected from './components/Protected';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Handovers from './pages/Handovers';
import HandoverForm from './pages/HandoverForm';
import HandoverDetail from './pages/HandoverDetail';
import Team from './pages/Team';
import Analytics from './pages/Analytics';
import Notifications from './pages/Notifications';

function Workspace({children}) { return <Protected><Layout/></Protected>; }
export default function App(){
 return <Routes>
  <Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/>
  <Route element={<Protected><Layout/></Protected>}>
   <Route index element={<Dashboard/>}/>
   <Route path="/handovers" element={<Handovers/>}/>
   <Route path="/handovers/new" element={<HandoverForm/>}/>
   <Route path="/handovers/:id" element={<HandoverDetail/>}/>
   <Route path="/handovers/:id/edit" element={<HandoverForm/>}/>
   <Route path="/team" element={<Team/>}/>
   <Route path="/analytics" element={<Analytics/>}/>
   <Route path="/notifications" element={<Notifications/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>;
}
