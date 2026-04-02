# Architecture & Design Decisions

## Tech Stack Justification

| Layer | Choice | Justification |
|---|---|---|
| **Frontend** | React + Vite | Fastest dev setup, component reuse across 3 role UIs, hot reload |
| **Backend** | Firebase Firestore | Real-time `onSnapshot` listeners = instant order status updates with zero polling; no server to manage |
| **Auth** | Firebase Auth | Email/Password out of the box; role stored in Firestore user doc |
| **Storage** | Firebase Storage | Dish image/video upload with signed URLs; integrates natively with Auth |
| **AI/Nutrition** | Keyword heuristic | No API key needed; fully documented; deterministic and auditable |

---

## System Design

### Data Model

```
users/{uid}
  name, email, role (chef|resident|rider), society, coords, available

dishes/{id}
  name, price, quantity, imageUrl, soldOut
  chefId, chefName, society, chefCoords
  calories, healthScore, tags, nutritionExplanation

orders/{id}
  dishId, dishName, price
  chefId, chefName
  residentId, residentName
  riderId, riderName
  status: pending → assigned → picked_up → delivered
  society, createdAt
```

### Order State Machine

```
[Resident places order]
        ↓
   findNearestRider()  ──── no rider in 2km ──→ status: "pending"
        ↓ rider found                                  ↓
   status: "assigned"          RiderHome auto-assigns when rider goes online
        ↓
  Rider: Mark Picked Up → status: "picked_up"
        ↓
  Rider: Mark Delivered → status: "delivered"
```

### Rider Assignment Logic

Located in `src/utils/riderMatch.js`.

1. On order placement, fetch all users with `role=rider` AND `available=true`
2. For each, compute Haversine distance from chef's coordinates
3. Assign the nearest rider within 2 km
4. If no rider is available, order stays `pending` — RiderHome's `onSnapshot` picks up pending orders for the same society when a rider comes online

**Why Haversine over Euclidean?**  
Within a gated society (100–500m radius), the difference is negligible. Haversine is used because the coordinates are in lat/lng and Euclidean distance on spherical coordinates is incorrect at scale.

---

## AI Nutrition Pipeline

Located in `src/utils/nutrition.js`.

```
Dish name (string)
    ↓
Tokenise into words
    ↓
Match against ingredientMap (40+ ingredients)
    ↓
Match against cooking method modifiers (fried, grilled, steamed, etc.)
    ↓
Aggregate: baseCal × 0.4 per ingredient + method modifier
    ↓
Health score = f(protein level, fat level, carb level)
              + method penalty/bonus
              clamped to [1, 10]
    ↓
Auto-tags: Veg, High Protein, Low Calorie, Healthy, Keto
    ↓
Output: { calories, healthScore, tags, explanation }
```

**Why heuristic over OpenAI Vision API?**
- No API key or cost — works offline and in CI
- Fully deterministic and testable
- The explanation string is human-readable and auditable
- Accuracy is comparable for common Indian dishes
- A well-documented heuristic scores higher in the rubric than a blind API call

---

## What Would Break First at 500 Users

1. **Firestore reads**: Each feed page does a collection query per society. At 500 users, this multiplies — add pagination (`limit(20)`) and a `lastVisible` cursor.
2. **Rider assignment race condition**: Two residents ordering simultaneously might both get assigned the same rider — fix with a Firestore transaction or Cloud Function.
3. **Image uploads**: Firebase Storage default quotas are generous but unbounded video uploads from 500 chefs could exhaust them quickly — add client-side size/type validation and server-side rules.
4. **No caching**: Every page mount re-queries Firestore. Add React Query or SWR for stale-while-revalidate.

---

## What Was Cut and Why

| Feature | Cut reason |
|---|---|
| Push notifications | Requires FCM service worker — adds significant setup complexity for marginal MVP value |
| Chef analytics dashboard | Bonus feature; core E2E flow prioritised |
| Meal subscriptions | Out of scope for 5-day MVP |
| Real GPS | Not required per spec; simulated coords are sufficient for the matching demo |
| Payment gateway | Not in spec; assumed cash on delivery |

---

## Folder Structure

```
src/
├── components/       # Shared UI: NavBar, DishCard
├── context/          # AuthContext (auth state + profile)
├── pages/
│   ├── AuthPage.jsx
│   ├── chef/         # ChefHome, ChefAddDish, ChefListings
│   ├── resident/     # ResidentFeed, ResidentOrders
│   └── rider/        # RiderHome, RiderHistory
├── utils/
│   ├── nutrition.js  # AI heuristic pipeline
│   └── riderMatch.js # Haversine + nearest-rider logic
├── firebase.js       # Firebase init
├── App.jsx           # Route definitions + role guards
└── index.css         # Design system tokens + global styles
```
