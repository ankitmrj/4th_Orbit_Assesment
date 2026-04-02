import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../../firebase'
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore'
import { useAuth } from '../../context/AuthContext'
import NavBar from '../../components/NavBar'

export default function ChefHome() {
  const { profile } = useAuth()
  const [dishes, setDishes] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(collection(db, 'dishes'), where('chefId', '==', profile.uid), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, snap => {
      setDishes(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [profile.uid])

  useEffect(() => {
    const q = query(collection(db, 'orders'), where('chefId', '==', profile.uid), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, snap => setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
    return unsub
  }, [profile.uid])

  const revenue = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + (o.price || 0), 0)
  const active = dishes.filter(d => !d.soldOut).length

  return (
    <div>
      <NavBar />
      <div className="page-container" style={{ paddingTop: 24 }}>
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 26 }}>Hello, {profile.name.split(' ')[0]} 👋</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{profile.society}</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 24 }}>
          {[
            { label: 'Active dishes', value: active, icon: '🍛' },
            { label: 'Total orders', value: orders.length, icon: '📦' },
            { label: 'Revenue', value: `₹${revenue}`, icon: '💰' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '14px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: 22 }}>{s.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--brand)', marginTop: 4 }}>{s.value}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          <Link to="/chef/add" style={{ flex: 1, textDecoration: 'none' }}>
            <button className="btn-primary" style={{ width: '100%', fontSize: 15, padding: '14px' }}>
              ➕ Add Dish of Day
            </button>
          </Link>
          <Link to="/chef/listings" style={{ flex: 1, textDecoration: 'none' }}>
            <button className="btn-secondary" style={{ width: '100%', fontSize: 15, padding: '14px' }}>
              📋 My Listings
            </button>
          </Link>
        </div>

        {/* Recent orders */}
        <h3 style={{ fontSize: 18, marginBottom: 12 }}>Recent Orders</h3>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📦</div>
            <p>No orders yet.<br />Add your first dish to start selling!</p>
          </div>
        ) : (
          orders.slice(0, 10).map(o => (
            <div key={o.id} className="card" style={{ padding: '14px 16px', marginBottom: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontWeight: 500, fontSize: 14 }}>{o.dishName}</p>
                <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
                  {o.residentName} · ₹{o.price}
                </p>
              </div>
              <span className={`status-pill status-${o.status}`}>{o.status?.replace('_', ' ')}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
