import AdminPage from './components/AdminPage';
import LandingPage from './components/LandingPage';

export default function App() {
  const path = window.location.pathname;
  if (path.startsWith('/admin')) {
    return <AdminPage />;
  }
  return <LandingPage />;
}
