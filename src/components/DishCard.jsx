export default function DishCard({ dish, action, actionLabel, actionLoading, secondary, secondaryLabel }) {
  const tagClass = {
    'Veg':          'badge-veg',
    'Healthy':      'badge-health',
    'High Protein': 'badge-protein',
    'Low Calorie':  'badge-cal',
    'Keto':         'badge-keto',
  }

  return (
    <div className="card fade-in" style={{ padding: 0, overflow: 'hidden', marginBottom: 14 }}>
      {/* Image */}
      <div style={{ position: 'relative', height: 180, background: '#F4F1EB', overflow: 'hidden' }}>
        {dish.imageUrl ? (
          <img src={dish.imageUrl} alt={dish.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>🍛</div>
        )}
        {dish.soldOut && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'white', fontWeight: 700, fontSize: 18, letterSpacing: 1 }}>SOLD OUT</span>
          </div>
        )}
        {/* Health Score badge */}
        <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(255,255,255,0.95)', borderRadius: 20, padding: '4px 10px', fontSize: 12, fontWeight: 600, color: 'var(--green)' }}>
          ⭐ {dish.healthScore}/10
        </div>
      </div>

      <div style={{ padding: '14px 16px 16px' }}>
        {/* Title row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
          <h3 style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3 }}>{dish.name}</h3>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--brand)', whiteSpace: 'nowrap', marginLeft: 8 }}>₹{dish.price}</span>
        </div>

        {/* Chef + Society */}
        {dish.chefName && (
          <p style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>
            👨‍🍳 {dish.chefName} · {dish.society}
          </p>
        )}

        {/* Nutrition row */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 10, fontSize: 13, color: 'var(--text2)' }}>
          <span>🔥 {dish.calories} kcal</span>
          <span>📦 Qty: {dish.quantity}</span>
        </div>

        {/* Tags */}
        {dish.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
            {dish.tags.map(t => (
              <span key={t} className={`badge ${tagClass[t] || 'badge-veg'}`}>{t}</span>
            ))}
          </div>
        )}

        {/* Actions */}
        {(action || secondary) && (
          <div style={{ display: 'flex', gap: 8 }}>
            {secondary && (
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => secondary(dish)}>
                {secondaryLabel}
              </button>
            )}
            {action && (
              <button className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                onClick={() => action(dish)} disabled={dish.soldOut || actionLoading}>
                {actionLoading === dish.id && <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />}
                {actionLabel || 'Order'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
