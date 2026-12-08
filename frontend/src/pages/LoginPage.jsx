import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';

const LoginPage = () => {
  const { customer, token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim() || (mode === 'register' && !name.trim())) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const regRes = await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
          },
        });

        if (!regRes.ok) {
          setError(regRes.data.message || 'Registration failed.');
          return;
        }
      }

      const loginRes = await apiRequest('/auth/login', {
        method: 'POST',
        body: {
          email: email.trim(),
          password,
        },
      });

      if (!loginRes.ok) {
        setError(loginRes.data.message || 'Invalid email or password.');
        return;
      }

      login(loginRes.data.customer, loginRes.data.token);
      navigate(loginRes.data.customer?.role === 'agent' ? '/agent' : '/book');
    } catch {
      setError('Unable to reach server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid-2 login-grid" style={{ alignItems: 'stretch' }}>
      {/* Home Overview Hero */}
      <section className="hero-panel">
        <div>
          <span className="eyebrow">SwiftParcel</span>
          <h1 className="hero-title">Fast city-to-city parcel delivery.</h1>
          <p style={{ opacity: 0.8, fontSize: '0.9rem', margin: 0 }}>
            Book shipments and track every step in one place.
          </p>
        </div>

        <div className="feature-list">
          <div className="feature-item">Standard &amp; Express shipping</div>
          <div className="feature-item">Live parcel status tracking</div>
          <div className="feature-item">Instant online fare estimate</div>
        </div>
      </section>

      {/* Login / Quick Navigation Card */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {token ? (
          <div className="form-stack">
            <span className="eyebrow">Signed In</span>
            <h2 style={{ margin: 0 }}>Welcome back, {customer?.name}</h2>
            <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>
              Active role: <strong>{role}</strong>. Choose where you want to go:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Link to="/book" className="btn btn-primary">
                Book a Parcel
              </Link>
              <Link to="/my-parcels" className="btn btn-outline">
                View My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className="btn btn-accent">
                  Open Agent Panel
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="tab-row">
              <button
                type="button"
                className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Create Account
              </button>
            </div>

            {error && <div className="alert-error" style={{ marginBottom: '0.9rem' }}>{error}</div>}

            <form className="form-stack" onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <div className="field">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      className="input"
                      type="text"
                      placeholder="Akshar Patel"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      className="input"
                      type="tel"
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className="field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  className="input"
                  type="email"
                  placeholder="customer@swiftparcel.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  className="input"
                  type="password"
                  placeholder="Enter password (min 6 chars)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-accent" disabled={loading}>
                {loading
                  ? mode === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : mode === 'login'
                    ? 'Sign In to SwiftParcel'
                    : 'Register Customer Account'}
              </button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
};

export default LoginPage;
