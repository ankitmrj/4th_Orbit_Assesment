import { useEffect, useState } from 'react'
import { db } from '../../firebase'
import {
  collection, query, where, onSnapshot, orderBy,
  doc, updateDoc, getDocs
} from 'firebase/firestore'
import { useAuth } from '../../context/AuthContext'
import NavBar from '../../components/NavBar'

const STATUS_LABELS = { assigned: 'New Job', picked_up: 'In Transit', delivered: 'Delivered', pending: 'Waiting Rider' }
const STATUS_COLORS = { assigned: 'var(--brand)', picked_up: '#5B21B6', delivered: 'var(--green)', pending: 'var(--amber)' }

export default function RiderHome() {
  const { profile } = useAuth()
  const [available, setAvailable] = useState(profile.available !== false)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)
  const [updating, setUpdating] = useState(null)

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

  // Also listen for pending orders (no rider assigned yet) to auto-assign
  useEffect(() => {
    if (!available) return
    const q = query(collection(db, 'orders'), where('status', '==', 'pending'), where('riderId', '==', null))
    const unsub = onSnapshot(q, async snap => {
      for (const d of snap.docs) {
        const order = d.data()
        // Assign this rider to pending orders in same society
        if (order.society === profile.society) {
          await updateDoc(doc(db, 'orders', d.id), {
            riderId: profile.uid,
            riderName: profile.name,
            status: 'assigned'
          })
        }
      }
    })
    return unsub
  }, [available, profile])

  async function toggleAvailability() {
    setToggling(true)
    const newVal = !available
    setAvailable(newVal)
    await updateDoc(doc(db, 'users', profile.uid), { available: newVal })
    setToggling(false)
  }

  async function updateStatus(order, nextStatus) {
    setUpdating(order.id)
    await updateDoc(doc(db, 'orders', order.id), { status: nextStatus })
    setUpdating(null)
  }

  const active = orders.filter(o => ['assigned', 'picked_up'].includes(o.status))
  const completed = orders.filter(o => o.status === 'delivered')

  return (
    <div>
      <NavBar />
      <div className="page-container" style={{ paddingTop: 24 }}>

        {/* Availability toggle */}
        <div className="card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px' }}>
          <div>
            <p style={{ fontWeight: 600, fontSize: 16 }}>Availability</p>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>
              {available ? '🟢 You are online — accepting deliveries' : '🔴 You are offline'}
            </p>
          </div>
          <button
            onClick={toggleAvailability}
            disabled={toggling}
            style={{
              width: 56, height: 30, borderRadius: 20, border: 'none',
              background: available ? 'var(--green)' : 'var(--border)',
              position: 'relative', cursor: 'pointer', transition: 'background 0.25s',
              flexShrink: 0
            }}>
            <div style={{
              position: 'absolute', top: 3, left: available ? 28 : 3,
              width: 24, height: 24, borderRadius: '50%',
              background: 'white', transition: 'left 0.25s',
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)'
            }} />
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
          <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--brand)' }}>{active.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Active jobs</div>
          </div>
          <div className="card" style={{ padding: '14px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--green)' }}>{completed.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>Delivered today</div>
          </div>
        </div>

        {/* Active orders */}
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>Active Jobs</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
        ) : active.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <div className="icon">🛵</div>
            <p>{available ? 'No active jobs right now.\nNew orders will appear here.' : 'Go online to start accepting deliveries.'}</p>
          </div>
        ) : (
          active.map(o => (
            <div key={o.id} className="card fade-in" style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 16 }}>{o.dishName}</p>
                  <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>
                    👨‍🍳 {o.chefName} → 🏠 {o.residentName}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>₹{o.price} · {o.society}</p>
                </div>
                <span className={`status-pill status-${o.status}`}>{STATUS_LABELS[o.status]}</span>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8 }}>
                {o.status === 'assigned' && (
                  <button
                    className="btn-primary"
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    onClick={() => updateStatus(o, 'picked_up')}
                    disabled={updating === o.id}>
                    {updating === o.id && <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />}
                    📦 Mark Picked Up
                  </button>
                )}
                {o.status === 'picked_up' && (
                  <button
                    className="btn-primary"
                    style={{ flex: 1, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    onClick={() => updateStatus(o, 'delivered')}
                    disabled={updating === o.id}>
                    {updating === o.id && <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />}
                    ✅ Mark Delivered
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
