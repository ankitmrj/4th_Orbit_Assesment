/**
 * Rider Assignment — Nearest Available Rider within 2km
 *
 * Uses Haversine formula for accurate great-circle distance.
 * GPS not required — coordinates are stored at signup (simulated).
 */

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * Find nearest available rider within maxKm
 * @param {object} orderCoords  { lat, lng } of the chef/society
 * @param {Array}  riders       array of rider user objects with coords + available
 * @param {number} maxKm        default 2
 * @returns rider object or null
 */
export function findNearestRider(orderCoords, riders, maxKm = 2) {
  const available = riders.filter(r => r.available === true && r.role === 'rider')
  if (!available.length) return null

  let best = null
  let bestDist = Infinity

  for (const rider of available) {
    if (!rider.coords) continue
    const d = haversineKm(
      orderCoords.lat, orderCoords.lng,
      rider.coords.lat, rider.coords.lng
    )
    if (d < bestDist && d <= maxKm) {
      best = rider
      bestDist = d
    }
  }
  return best
}
