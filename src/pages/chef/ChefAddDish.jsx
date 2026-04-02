import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { db, storage } from '../../firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { useAuth } from '../../context/AuthContext'
import { analyseNutrition } from '../../utils/nutrition'
import NavBar from '../../components/NavBar'

export default function ChefAddDish() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const fileRef = useRef()

  const [form, setForm] = useState({ name: '', price: '', quantity: '' })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [nutrition, setNutrition] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  function handleNameChange(v) {
    set('name', v)
    if (v.length > 2) {
      setNutrition(analyseNutrition(v))
    } else {
      setNutrition(null)
    }
  }

  function handleFile(e) {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    const url = URL.createObjectURL(f)
    setPreview(url)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.price || !form.quantity) {
      setError('Please fill all fields.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const nutr = nutrition || analyseNutrition(form.name)
      let imageUrl = ''

      if (file) {
        const storageRef = ref(storage, `dishes/${profile.uid}/${Date.now()}_${file.name}`)
        await uploadBytes(storageRef, file)
        imageUrl = await getDownloadURL(storageRef)
      }

      await addDoc(collection(db, 'dishes'), {
        name: form.name,
        price: Number(form.price),
        quantity: Number(form.quantity),
        imageUrl,
        chefId: profile.uid,
        chefName: profile.name,
        society: profile.society,
        chefCoords: profile.coords,
        calories: nutr.calories,
        healthScore: nutr.healthScore,
        tags: nutr.tags,
        nutritionExplanation: nutr.explanation,
        soldOut: false,
        createdAt: serverTimestamp()
      })

      navigate('/chef/listings')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <NavBar />
      <div className="page-container" style={{ paddingTop: 24 }}>
        <h2 style={{ fontSize: 24, marginBottom: 6 }}>Add Dish of the Day</h2>
        <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>Nutrition is auto-estimated as you type</p>

        <form onSubmit={handleSubmit}>
          {/* Image upload */}
          <div style={{ marginBottom: 20 }}>
            <div onClick={() => fileRef.current.click()}
              style={{ height: 180, background: preview ? 'black' : 'var(--surface2)', borderRadius: 'var(--radius-lg)', border: '2px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden', position: 'relative' }}>
              {preview ? (
                <img src={preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text3)' }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
                  <p style={{ fontSize: 13 }}>Tap to add photo / video</p>
                </div>
              )}
            </div>
            <input type="file" ref={fileRef} accept="image/*,video/*" style={{ display: 'none' }} onChange={handleFile} />
          </div>

          <div className="form-group">
            <label>Dish name *</label>
            <input placeholder="e.g. Paneer Paratha, Chicken Biryani" value={form.name} onChange={e => handleNameChange(e.target.value)} required />
          </div>

          {/* Live nutrition preview */}
          {nutrition && (
            <div className="card fade-in" style={{ padding: '14px 16px', marginBottom: 16, background: 'var(--surface2)', border: '1.5px solid var(--border)' }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Nutrition Estimate</p>
              <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--brand)' }}>{nutrition.calories}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>kcal</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--green)' }}>{nutrition.healthScore}/10</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>health score</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
                {nutrition.tags.map(t => <span key={t} className="badge badge-veg">{t}</span>)}
              </div>
              <p style={{ fontSize: 11, color: 'var(--text3)', fontStyle: 'italic' }}>{nutrition.explanation}</p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Price (₹) *</label>
              <input type="number" placeholder="120" value={form.price} onChange={e => set('price', e.target.value)} min="1" required />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Qty available *</label>
              <input type="number" placeholder="5" value={form.quantity} onChange={e => set('quantity', e.target.value)} min="1" required />
            </div>
          </div>

          {error && <div className="form-error" style={{ padding: '8px 12px', background: '#FFF0F0', borderRadius: 8, marginBottom: 12 }}>{error}</div>}

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} disabled={loading}>
            {loading && <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
            Publish Dish
          </button>
        </form>
      </div>
    </div>
  )
}
