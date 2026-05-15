import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LogIn, 
  LogOut, 
  RefreshCw, 
  ShieldCheck, 
  ShieldAlert, 
  User, 
  Building2,
  Save,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [user, setUser] = useState(null);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [env, setEnv] = useState('https://login.salesforce.com'); // Default to Production

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get('/api/user');
      setUser(res.data);
    } catch (err) {
      setUser(null);
    }
  };

  const getMetadata = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('/api/rules');
      setRules(res.data);
    } catch (err) {
      setError('Failed to fetch validation rules.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRule = (id) => {
    setRules(prev => prev.map(rule => 
      rule.Id === id ? { ...rule, Active: !rule.Active, _dirty: true } : rule
    ));
  };

  const setAllRules = (state) => {
    setRules(prev => prev.map(rule => ({ ...rule, Active: state, _dirty: true })));
  };

  const deployChanges = async () => {
    const changedRules = rules.filter(r => r._dirty);
    if (changedRules.length === 0) return;

    setDeploying(true);
    setError(null);
    try {
      await axios.post('/api/rules/update', { rules: changedRules });
      setSuccess('Successfully deployed changes to Salesforce!');
      setRules(prev => prev.map(r => ({ ...r, _dirty: false })));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const detailMsg = err.response?.data?.details || err.message;
      setError(`Deployment failed: ${detailMsg}`);
    } finally {
      setDeploying(false);
    }
  };

  const handleLogin = () => {
    window.location.href = `/api/auth/login?env=${encodeURIComponent(env)}`;
  };

  const handleLogout = () => {
    window.location.href = '/api/auth/logout';
  };

  if (!user) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card" 
          style={{ textAlign: 'center', maxWidth: '400px' }}
        >
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ background: 'var(--primary)', width: '60px', height: '60px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <ShieldCheck size={32} color="white" />
            </div>
            <h1 style={{ marginBottom: '0.5rem' }}>Salesforce Rule Manager</h1>
            <p style={{ color: 'var(--text-muted)' }}>Securely manage your Salesforce validation rules in one place.</p>
          </div>
          
          <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>Environment</label>
            <select 
              value={env} 
              onChange={(e) => setEnv(e.target.value)}
              style={{ width: '100%', background: 'var(--card-bg)', color: 'white', border: '1px solid var(--border)', padding: '10px', borderRadius: '8px', outline: 'none' }}
            >
              <option value="https://login.salesforce.com">Production / Developer</option>
              <option value="https://test.salesforce.com">Sandbox</option>
            </select>
          </div>

          <button 
            onClick={handleLogin}
            style={{ width: '100%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '1.1rem' }}
          >
            <LogIn size={20} /> Login with Salesforce
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <nav>
        <div className="logo">Salesforce Rule Manager <span style={{fontSize: '0.7rem', opacity: 0.5}}>v2</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
              <User size={16} color="var(--primary)" /> {user.username}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <Building2 size={14} /> {user.org_name || 'Org'}
            </div>
          </div>
          <button onClick={handleLogout} style={{ background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)', padding: '8px 12px' }}>
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      <main className="container fade-in">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1>Account Validation Rules</h1>
            <p style={{ color: 'var(--text-muted)' }}>Control and deploy validation rules for the Account object.</p>
          </div>
          <button 
            onClick={getMetadata} 
            disabled={loading}
            style={{ background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <RefreshCw size={18} className={loading ? 'spin' : ''} />
            {loading ? 'Fetching...' : 'Get Metadata'}
          </button>
        </header>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldAlert size={20} /> {error}
            </div>
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', color: 'var(--success)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle2 size={20} /> {success}
          </div>
        )}

        <AnimatePresence>
          {rules.length > 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button onClick={() => setAllRules(true)} style={{ background: 'var(--card-bg)', color: 'var(--text)', border: '1px solid var(--border)' }}>Enable All</button>
                <button onClick={() => setAllRules(false)} style={{ background: 'var(--card-bg)', color: 'var(--text)', border: '1px solid var(--border)' }}>Disable All</button>
                <button 
                  onClick={deployChanges} 
                  disabled={deploying || !rules.some(r => r._dirty)}
                  style={{ marginLeft: 'auto', background: 'var(--success)', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Save size={18} />
                  {deploying ? 'Deploying...' : 'Deploy Changes'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {rules.map(rule => (
                  <motion.div 
                    layout
                    key={rule.Id} 
                    className="glass-card" 
                    style={{ padding: '1.5rem', position: 'relative', borderLeft: rule._dirty ? '4px solid var(--primary)' : '1px solid var(--border)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1.1rem' }}>{rule.ValidationName}</h3>
                      <label className="switch">
                        <input 
                          type="checkbox" 
                          checked={rule.Active} 
                          onChange={() => toggleRule(rule.Id)} 
                        />
                        <span className="slider"></span>
                      </label>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', minHeight: '3rem' }}>
                      {rule.Description || 'No description provided.'}
                    </p>
                    <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: rule.Active ? 'var(--success)' : 'var(--text-muted)' }}>
                      {rule.Active ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                      {rule.Active ? 'Active' : 'Inactive'}
                      {rule._dirty && <span style={{ color: 'var(--primary)', marginLeft: 'auto', fontWeight: 'bold' }}>• Pending</span>}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : !loading && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
              <RefreshCw size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
              <p>No validation rules loaded. Click "Get Metadata" to start.</p>
            </div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}

export default App;
