import { useEffect, useState } from 'react'
import { db } from '../../firebase'
import { collection, query, where, onSnapshot, orderBy, addDoc, getDocs, serverTimestamp } from 'firebase/firestore'
import { useAuth } from '../../context/AuthContext'
import { findNearestRider } from '../../utils/riderMatch'
import DishCard from '../../components/DishCard'
import NavBar from '../../components/NavBar'

const FILTERS = ['All', 'Veg', 'High Protein', 'Low Calorie', 'Healthy']

export default function ResidentFeed() {
  const { profile } = useAuth()
  const [dishes, setDishes] = useState([])
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [ordering, setOrdering] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const q = query(
      collection(db, 'dishes'),
      where('society', '==', profile.society),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, snap => {
      setDishes(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [profile.society])

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  async function handleOrder(dish) {
    if (dish.soldOut) return
    setOrdering(dish.id)
    try {
      // Get all available riders in same society
      const ridersSnap = await getDocs(
        query(collection(db, 'users'), where('role', '==', 'rider'), where('available', '==', true))
      )
      const riders = ridersSnap.docs.map(d => d.data())

      // Find nearest within 2km
      const chefCoords = dish.chefCoords || { lat: 26.7605, lng: 83.3731 }
      const rider = findNearestRider(chefCoords, riders)

      await addDoc(collection(db, 'orders'), {
        dishId: dish.id,
        dishName: dish.name,
        price: dish.price,
        chefId: dish.chefId,
        chefName: dish.chefName,
        society: dish.society,
        residentId: profile.uid,
        residentName: profile.name,
        riderId: rider?.uid || null,
        riderName: rider?.name || null,
        status: rider ? 'assigned' : 'pending',
        createdAt: serverTimestamp()
      })

      showToast(rider
        ? `✅ Order placed! Rider ${rider.name} is on the way.`
        : '✅ Order placed! Finding a rider...')
    } catch (err) {
      showToast('❌ Could not place order. Try again.')
    } finally {
      setOrdering(null)
    }
  }

  const filtered = filter === 'All'
    ? dishes
    : dishes.filter(d => d.tags?.includes(filter))

  return (
    <div>
      <NavBar />

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 70, left: '50%', transform: 'translateX(-50%)', background: 'var(--text)', color: 'white', padding: '12px 20px', borderRadius: 12, fontSize: 14, zIndex: 1000, whiteSpace: 'nowrap', boxShadow: 'var(--shadow-lg)' }}>
          {toast}
        </div>
      )}

      <div className="page-container" style={{ paddingTop: 20 }}>
        {/* Header */}
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ fontSize: 26 }}>Today's Menu 🍽️</h2>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>{profile.society}</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 20, scrollbarWidth: 'none' }}>
          {FILTERS.map(f => (
            <button key={f} className={`tag-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ whiteSpace: 'nowrap' }}>
              {f}
            </button>
          ))}
        </div>

        {/* Dishes */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="icon">{filter === 'All' ? '🍛' : '🔍'}</div>
            <p>{filter === 'All' ? 'No dishes available yet.\nCheck back later!' : `No ${filter} dishes today.`}</p>
          </div>
        ) : (
          filtered.map(dish => (
            <DishCard
              key={dish.id}
              dish={dish}
              action={handleOrder}
              actionLabel="Order Now"
              actionLoading={ordering}
            />
          ))
        )}
      </div>
    </div>
  )
}
