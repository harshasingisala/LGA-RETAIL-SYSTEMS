# NEXUS

Your knowledge universe.

## Structure

```
NEXUS/
├── frontend/   Vite + React + TypeScript + Tailwind
└── backend/    Node + Express
```

## Run

**Backend** (port 4000):
```bash
cd backend
npm install
npm run dev
```

**Frontend** (port 5173):
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Login

Any email + password works in dev mode. Seed user: `arjun@nexus.dev` / `nexus`.
Returning users (`hasExistingGoal: true`) skip onboarding and land on the Universe dashboard.

## Frozen flow

Landing → Login → Onboarding (3 steps) → Goal entry → Compiling → Knowledge Universe dashboard → Mission → Checkpoint → State update → back to Universe.
