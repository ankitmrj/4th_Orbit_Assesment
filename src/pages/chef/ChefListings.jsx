import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../../firebase'
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc } from 'firebase/firestore'
import { useAuth } from '../../context/AuthContext'
import DishCard from '../../components/DishCard'
import NavBar from '../../components/NavBar'

export default function ChefListings() {
  const { profile } = useAuth()
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(null)

  useEffect(() => {
    const q = query(
      collection(db, 'dishes'),
      where('chefId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, snap => {
      setDishes(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    })
    return unsub
  }, [profile.uid])

  async function toggleSoldOut(dish) {
    setToggling(dish.id)
    await updateDoc(doc(db, 'dishes', dish.id), { soldOut: !dish.soldOut })
    setToggling(null)
  }

  return (
    <div>
      <NavBar />
      <div className="page-container" style={{ paddingTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 24 }}>My Listings</h2>
          <Link to="/chef/add">
            <button className="btn-primary" style={{ padding: '8px 16px' }}>+ Add</button>
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60 }}><span className="spinner" /></div>
        ) : dishes.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🍛</div>
            <p>No dishes yet.<br />Add your first dish of the day!</p>
            <Link to="/chef/add">
              <button className="btn-primary" style={{ marginTop: 16 }}>Add Dish</button>
            </Link>
          </div>
        ) : (
          dishes.map(dish => (
            <DishCard
              key={dish.id}
              dish={dish}
              secondary={toggleSoldOut}
              secondaryLabel={dish.soldOut ? '✅ Mark Available' : '🚫 Mark Sold Out'}
              actionLoading={toggling}
            />
          ))
        )}
      </div>
    </div>
  )
}
