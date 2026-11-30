# Coy — SDE Intern Assignment

**Candidate:** Rishi Gurjar (B.Tech ECE, IIIT Nagpur)  
**Repository:** Standalone Mobile-First Next.js + TypeScript Implementation of Coy's **Discover** Tab & Product Analysis

---

## Part A: Product Exploration & Two Core Feature Proposals

After signing up on [app.getcoy.com](https://app.getcoy.com) and walking through the end-to-end onboarding flow—**Phone OTP login**, **adding a crush**, **email verification**, **invite link sharing**, and the **extra-slots screen**—it is clear that Coy's strongest differentiator is **zero-rejection psychological safety**: nobody knows you liked them unless the feeling is mutual.

However, two structural friction points stand out in the current experience that directly impact activation, viral loop conversion, and retention:

### Feature 1: Privacy-Preserving "Mutual Circle Hints" (Opt-In Contextual Clues)

- **What it is:**  
  When someone adds you as a crush on Coy, instead of keeping your crush inbox completely silent (or revealing their identity), Coy sends an opt-in, anonymized contextual hint derived strictly from shared metadata—for example:
  > *"Someone from **IIIT Nagpur** (or **1 mutual contact / shared interest**) secretly added you on Coy."*
  Users can control their hint granularity in privacy settings (*Exact Campus/City*, *Broad Region Only*, or *Completely Hidden*).
- **Why it is required:**  
  1. **Solves the Cold-Start & Curiosity Gap:** In a double-opt-in crush model, a user who has been secretly liked has no signal to return to the app unless they happen to guess that exact person. A non-identifying contextual hint creates immediate intrigue without compromising Coy's core promise of anonymity.
  2. **Drives High-Intent Invite Loops:** Knowing *someone in your college or friend circle* added you motivates users to share their Coy invite link in campus/group chats and actively add people they suspect—turning passive signups into active network expansion.
  3. **Increases Slot Monetization Naturally:** Users who receive a contextual hint are far more motivated to unlock extra crush slots when they have a genuine hypothesis about who liked them.

---

### Feature 2: "Icebreaker Prompts & Time-Boxed Reveal" on Mutual Match

- **What it is:**  
  The moment two users mutually match on Coy, instead of dropping them into a blank chat or dead-end match screen, Coy presents:
  1. **Mutual Context Card:** Highlights overlapping signals (shared college, mutual interests, or how long ago each person added the other—e.g., *"You both crushed on each other within 48 hours"*).
  2. **One-Tap Contextual Icebreakers:** Three tailored conversation starters based on shared interests or playful Coy-themed prompts so the first message takes zero effort.
- **Why it is required:**  
  1. **Eliminates Post-Match Drop-Off:** Even when mutual interest is confirmed, shy users—Coy's primary target audience—often freeze on who should text first or what to say. Structured icebreakers convert a passive match into an active conversation within the first 60 seconds.
  2. **Reinforces Emotional Payoff:** Surfacing mutual overlap at the moment of match validates *why* the connection makes sense and elevates Coy from a one-time novelty reveal into a meaningful social connection product.

---

## Part B: "Discover" Tab — Technical Architecture & Implementation

### Tech Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion (spring-physics touch/mouse drag gestures), Lucide Icons.
- **Backend:** Next.js Route Handlers (`/api/feed`, `/api/swipe`, `/api/matches`, `/api/reset`).
- **Persistence:** File-backed JSON datastore (`data/profiles.json` & `data/state.json`) so all swipes and mutual matches persist reliably across browser reloads and server restarts without external setup.

### Key Requirements Implemented
1. **32 Seeded Mock Profiles (`data/profiles.json`):**
   - Includes `name`, `age`, `photo`, `bio`, `collegeOrCity`, and `interests`.
   - 14 profiles are pre-seeded with `hasLikedCurrentUser: true` so mutual matches trigger naturally during testing.
2. **Privacy-First API Design (`src/lib/store.ts`):**
   - `sanitizeProfile()` explicitly strips `hasLikedCurrentUser` before sending any profile payload to the frontend (`GET /api/feed` or `GET /api/matches`). Inspecting network responses will never leak who has liked the user unless a mutual match occurs.
3. **Mobile-First Swipe Experience (`src/components/SwipeCard.tsx`):**
   - Smooth drag gestures with dynamic card tilt and real-time `LIKE` / `PASS` stamps on mobile and desktop.
   - Dedicated accessible action buttons (`Pass`, `Reset`, `Like`) for desktop/keyboard users.
   - Swiped profiles are filtered out server-side and never reappear.
   - Clean empty state with one-click demo reset when all cards are exhausted.
4. **Mutual Match Flow (`src/components/MatchModal.tsx` & `src/components/MatchesView.tsx`):**
   - Celebratory *"It's a match!"* overlay triggered only on reciprocal likes.
   - Persistent **Matches** view displaying all confirmed mutual matches.
5. **Navigation Shell (`src/app/page.tsx`):**
   - Mobile-first bottom tab bar featuring a clean placeholder **Home** tab and the full-featured **Discover** tab.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/feed` | Returns unseen profiles (`hasLikedCurrentUser` stripped) |
| `POST` | `/api/swipe` | Body: `{ targetUserId, direction: "like" \| "pass" }`. Persists swipe and returns `{ success, isMatch, matchedProfile }` |
| `GET` | `/api/matches` | Returns all confirmed mutual matches ordered most-recent first |
| `POST` | `/api/reset` | Resets `data/state.json` for repeatable demo walkthroughs |

---

## Getting Started Locally

```bash
# 1. Install dependencies
npm install

# 2. Run automated backend & privacy tests
npm test

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (or mobile device emulator) to test the **Discover** tab.
