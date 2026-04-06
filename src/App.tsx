import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Membership from './pages/Membership';
import Events from './pages/Events';
import ClubEvents from './pages/ClubEvents';
import Blog from './pages/Blog';
import Admin from './pages/Admin';
import MembersCorner from './pages/MembersCorner';
import Layout from './components/Layout';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/events" element={<Events />} />
            <Route path="/club-events" element={<ClubEvents />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/members-corner" element={<MembersCorner />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}
