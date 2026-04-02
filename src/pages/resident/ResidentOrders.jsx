import { useEffect, useState } from 'react'
import { db } from '../../firebase'
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore'
import { useAuth } from '../../context/AuthContext'
import NavBar from '../../components/NavBar'

const STATUS_STEPS = ['pending', 'assigned', 'picked_up', 'delivered']
const STATUS_LABELS = { pending: 'Finding rider', assigned: 'Rider assigned', picked_up: 'Picked up', delivered: 'Delivered' }
const STATUS_ICONS  = { pending: '⏳', assigned: '🛵', picked_up: '📦', delivered: '✅' }

function OrderTimeline({ status }) {
  const idx = STATUS_STEPS.indexOf(status)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, margin: '12px 0 8px' }}>
      {STATUS_STEPS.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', flex: i < STATUS_STEPS.length - 1 ? 1 : 'none' }}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13,
            background: i <= idx ? 'var(--brand)' : 'var(--surface2)',
            color: i <= idx ? 'white' : 'var(--text3)',
            border: `2px solid ${i <= idx ? 'var(--brand)' : 'var(--border)'}`,
            flexShrink: 0 }}>
            {i <= idx ? '✓' : i + 1}
          </div>
          {i < STATUS_STEPS.length - 1 && (
            <div style={{ flex: 1, height: 2, background: i < idx ? 'var(--brand)' : 'var(--border)' }} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function ResidentOrders() {
  const { profile } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, 'orders'),
      where('residentId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, snap => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [profile.uid])

  return (
    <div>
      <NavBar />
      <div className="page-container" style={{ paddingTop: 24 }}>
        <h2 style={{ fontSize: 24, marginBottom: 20 }}>My Orders 📦</h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📦</div>
            <p>No orders yet.<br />Browse today's menu and place your first order!</p>
          </div>
        ) : (
          orders.map(o => (
            <div key={o.id} className="card fade-in" style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 16 }}>{o.dishName}</p>
                  <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>by {o.chefName} · ₹{o.price}</p>
                </div>
                <span style={{ fontSize: 22 }}>{STATUS_ICONS[o.status]}</span>
              </div>

              <OrderTimeline status={o.status} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <span className={`status-pill status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
                {o.riderName && (
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>🛵 {o.riderName}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
