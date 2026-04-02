import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const SOCIETIES = ['Green Valley Society', 'Sunrise Apartments', 'Shanti Nagar', 'Royal Enclave', 'Heritage Homes']
const ROLES = [
  { value: 'resident', label: 'Resident', icon: '🏠', desc: 'Browse & order food' },
  { value: 'chef',     label: 'HomeChef', icon: '👨‍🍳', desc: 'Cook & sell dishes' },
  { value: 'rider',    label: 'Rider',    icon: '🛵', desc: 'Deliver orders' },
]

export default function AuthPage() {
  const navigate = useNavigate()
  const { login, signup } = useAuth()
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    email: '', password: '', name: '', role: 'resident', society: SOCIETIES[0]
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      let profile
      if (mode === 'login') {
        profile = await login(form.email, form.password)
      } else {
        if (!form.name.trim()) throw new Error('Name is required')
        profile = await signup(form.email, form.password, form.name, form.role, form.society)
      }
      const dest = profile.role === 'chef' ? '/chef' : profile.role === 'rider' ? '/rider' : '/resident'
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err.message.replace('Firebase: ', '').replace(/\(auth\/.*\)/, '').trim())
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', background: 'var(--bg)' }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🍱</div>
        <h1 style={{ fontSize: 32, color: 'var(--brand)', letterSpacing: '-0.5px' }}>Society HomeChef</h1>
        <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 6 }}>Homemade food from your neighbours</p>
      </div>

      <div className="card fade-in" style={{ width: '100%', maxWidth: 400 }}>
        {/* Tab switcher */}
        <div style={{ display: 'flex', background: 'var(--surface2)', borderRadius: 10, padding: 4, marginBottom: 24 }}>
          {['login', 'signup'].map(m => (
            <button key={m} onClick={() => { setMode(m); setError('') }}
              style={{ flex: 1, padding: '8px', borderRadius: 8, fontWeight: 500, fontSize: 14,
                background: mode === m ? 'var(--surface)' : 'transparent',
                color: mode === m ? 'var(--text)' : 'var(--text3)',
                boxShadow: mode === m ? 'var(--shadow)' : 'none' }}>
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="form-group">
                <label>Full name</label>
                <input placeholder="Your name" value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>

              <div className="form-group">
                <label>I am a...</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {ROLES.map(r => (
                    <button type="button" key={r.value} onClick={() => set('role', r.value)}
                      style={{ flex: 1, padding: '10px 8px', borderRadius: 10, textAlign: 'center',
                        border: `2px solid ${form.role === r.value ? 'var(--brand)' : 'var(--border)'}`,
                        background: form.role === r.value ? 'var(--brand-light)' : 'var(--surface)',
                        cursor: 'pointer' }}>
                      <div style={{ fontSize: 20 }}>{r.icon}</div>
                      <div style={{ fontSize: 12, fontWeight: 500, color: form.role === r.value ? 'var(--brand)' : 'var(--text2)', marginTop: 2 }}>{r.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Society</label>
                <select value={form.society} onChange={e => set('society', e.target.value)}>
                  {SOCIETIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="your@email.com" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} required />
          </div>

          {error && <div className="form-error" style={{ marginBottom: 12, padding: '8px 12px', background: '#FFF0F0', borderRadius: 8 }}>{error}</div>}

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} disabled={loading}>
            {loading && <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text3)', marginTop: 16 }}>
          {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
          <button className="btn-ghost" style={{ padding: '0 4px', fontSize: 13, color: 'var(--brand)', fontWeight: 500 }}
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
