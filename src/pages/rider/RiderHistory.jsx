import { useEffect, useState } from 'react'
import { db } from '../../firebase'
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore'
import { useAuth } from '../../context/AuthContext'
import NavBar from '../../components/NavBar'

export default function RiderHistory() {
  const { profile } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, 'orders'),
      where('riderId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, snap => {
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [profile.uid])

  const delivered = orders.filter(o => o.status === 'delivered')
  const earnings = delivered.length * 20  // ₹20 flat delivery fee per order

  return (
    <div>
      <NavBar />
      <div className="page-container" style={{ paddingTop: 24 }}>
        <h2 style={{ fontSize: 24, marginBottom: 20 }}>Delivery History 📋</h2>

        {/* Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
          <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--green)' }}>{delivered.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Total delivered</div>
          </div>
          <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--brand)' }}>₹{earnings}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Earnings (₹20/delivery)</div>
          </div>
        </div>

        {/* All orders */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <p>No deliveries yet.</p>
          </div>
        ) : (
          orders.map(o => (
            <div key={o.id} className="card fade-in" style={{ marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontWeight: 500, fontSize: 15 }}>{o.dishName}</p>
                <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
                  {o.residentName} · ₹{o.price}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`status-pill status-${o.status}`}>{o.status?.replace('_', ' ')}</span>
                {o.status === 'delivered' && (
                  <p style={{ fontSize: 11, color: 'var(--green)', marginTop: 4, fontWeight: 500 }}>+₹20</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
