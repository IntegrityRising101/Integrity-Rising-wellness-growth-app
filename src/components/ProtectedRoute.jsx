import { useAuth } from '../auth/AuthContext';
import './ProtectedRoute.css';

export default function ProtectedRoute({ title, children }) {
  const { user, loading, isConfigured } = useAuth();

  if (loading) {
    return <div className="protected-route-status" role="status">Checking your secure sign-in…</div>;
  }

  if (!isConfigured) {
    return (
      <div className="protected-route-notice" role="alert">
        <h3>Member access is temporarily unavailable</h3>
        <p>Secure account access is not connected yet. Please return after the app administrator completes the Supabase configuration.</p>
        <a href="#safety">Open Safety &amp; Support</a>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="protected-route-notice" role="region" aria-label={`Sign-in required for ${title}`}>
        <p className="protected-route-kicker">MEMBER SPACE</p>
        <h3>Sign in to open {title}</h3>
        <p>This area is reserved for signed-in Integrity Rising members. Your private account data is protected by Supabase authentication and database access policies.</p>
        <a className="protected-route-link" href="#account">Sign in or create a free account <span aria-hidden="true">→</span></a>
      </div>
    );
  }

  return children;
}
