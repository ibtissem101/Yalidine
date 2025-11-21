# Yalidine Frontend-Backend Integration Guide

## Project Structure

```
yalidine/
├── frontend/                 # React + Vite Frontend (Port 3000)
│   ├── components/          # Reusable UI components
│   ├── pages/              # Page components
│   ├── services/           # API clients and services
│   │   └── api.ts          # Centralized API client
│   ├── App.tsx
│   ├── index.tsx
│   ├── index.html
│   └── types.ts
│
├── backend/                 # Express + PostgreSQL Backend (Port 5000)
│   └── server/
│       ├── routes/         # API route handlers
│       │   ├── security.ts
│       │   ├── parcels.ts
│       │   ├── couriers.ts
│       │   ├── tracking.ts
│       │   └── analytics.ts
│       ├── prisma/         # Database schema and migrations
│       ├── index.ts        # Server entry point
│       └── package.json
│
├── vite.config.ts          # Vite config with API proxy
├── tsconfig.json           # TypeScript configuration
├── start-backend.ps1       # Backend startup script
└── start-frontend.ps1      # Frontend startup script
```

## Quick Start

### 1. Start Backend Server (Port 5000)

Open a terminal and run:

```powershell
cd c:\Users\user\Desktop\yalidine
.\start-backend.ps1
```

The backend will start on `http://localhost:5000`

### 2. Start Frontend Server (Port 3000)

Open a **new terminal** and run:

```powershell
cd c:\Users\user\Desktop\yalidine
.\start-frontend.ps1
```

The frontend will start on `http://localhost:3000`

### 3. Access the Application

Navigate to: `http://localhost:3000`

## How It Works

### API Proxy Configuration

The Vite dev server (frontend) proxies API requests to the backend:

**vite.config.ts:**

```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    }
  }
}
```

**What this means:**

- Frontend runs on `http://localhost:3000`
- Backend runs on `http://localhost:5000`
- Any request to `/api/*` from frontend is proxied to `http://localhost:5000/api/*`

### Centralized API Client

All API calls use the centralized client in `frontend/services/api.ts`:

```typescript
import { api, endpoints } from "../../services/api";

// Example: Fetch security events
const events = await api.get(endpoints.security.events);

// Example: Create parcel
const newParcel = await api.post(endpoints.parcels.create, parcelData);

// Example: Update courier
await api.put(endpoints.couriers.update("courier-123"), updateData);
```

### Available API Endpoints

#### Security

- `GET /api/security/events` - Get all security events
- `GET /api/security/stats` - Get security statistics
- `POST /api/security/quarantine/:parcelId` - Quarantine a parcel
- `POST /api/security/parcels/:parcelId/disable-tag` - Disable RFID tag

#### Parcels

- `GET /api/parcels` - List all parcels
- `GET /api/parcels/:id` - Get parcel by ID
- `POST /api/parcels` - Create new parcel
- `PUT /api/parcels/:id` - Update parcel
- `DELETE /api/parcels/:id` - Delete parcel
- `GET /api/parcels/recent` - Get recent parcels

#### Couriers

- `GET /api/couriers` - List all couriers
- `GET /api/couriers/:id` - Get courier by ID
- `GET /api/couriers/active` - Get active couriers

#### Tracking

- `GET /api/tracking/live` - Live tracking data
- `GET /api/tracking/courier/:id` - Track specific courier
- `GET /api/tracking/parcel/:id` - Track specific parcel

## Environment Variables

### Backend (.env in backend/server/)

```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/yalidine"
GEMINI_API_KEY="your-api-key-here"
```

### Frontend (.env.local in root/)

```env
GEMINI_API_KEY="your-api-key-here"
```

## Changes Made

### 1. Removed Animations from SecurityMonitor

✅ Removed `animate-spin` from loading spinner
✅ Removed all `transition-all` classes
✅ Removed all `transition-colors` classes
✅ Static, non-animated UI for better performance

### 2. Backend Integration

✅ Created centralized API client (`frontend/services/api.ts`)
✅ Updated SecurityMonitor to use API client instead of direct fetch
✅ Configured Vite proxy to route `/api/*` to backend
✅ Backend runs on port 5000
✅ Frontend runs on port 3000

### 3. Project Reorganization

✅ Moved all frontend code to `frontend/` directory
✅ Moved all backend code to `backend/` directory
✅ Updated Vite config with new root directory
✅ Updated TypeScript config with new paths

## Development Workflow

### Making API Calls

**Before:**

```typescript
const response = await fetch("http://localhost:3000/api/security/events");
const data = await response.json();
```

**After:**

```typescript
import { api, endpoints } from "../../services/api";

const data = await api.get(endpoints.security.events);
```

### Adding New Endpoints

1. **Add to backend** (`backend/server/routes/yourroute.ts`)
2. **Add to API client** (`frontend/services/api.ts`):
   ```typescript
   export const endpoints = {
     // ... existing endpoints
     yourFeature: {
       list: "/your-feature",
       get: (id: string) => `/your-feature/${id}`,
     },
   };
   ```
3. **Use in components**:
   ```typescript
   const data = await api.get(endpoints.yourFeature.list);
   ```

## Troubleshooting

### Backend won't start

1. Check if port 5000 is available: `netstat -ano | findstr "5000"`
2. Ensure PostgreSQL is running
3. Check `.env` file in `backend/server/`

### Frontend can't connect to backend

1. Ensure backend is running on port 5000
2. Check Vite proxy configuration in `vite.config.ts`
3. Open browser DevTools > Network tab to see if requests are proxied

### API calls failing

1. Check browser console for errors
2. Verify backend route exists in `backend/server/routes/`
3. Ensure API endpoint is added to `frontend/services/api.ts`

## Testing

### Test Backend API

```powershell
# In backend/server directory
npm test
# Or manually test with curl
curl http://localhost:5000/api/parcels
```

### Test Frontend

```powershell
# In root directory
npm run dev
# Open http://localhost:3000
```

## Deployment

### Production Build

**Frontend:**

```powershell
npm run build
# Output: dist/ directory
```

**Backend:**

```powershell
cd backend/server
npm run build
npm run serve
```

## Next Steps

1. ✅ Review `frontend/services/api.ts` endpoints
2. ✅ Test all API integrations
3. ✅ Update other pages to use centralized API client
4. ✅ Add error handling and loading states
5. ✅ Implement authentication/authorization
6. ✅ Add unit tests for API calls

## Notes

- **No CORS issues**: Vite proxy handles cross-origin requests
- **Type safety**: API client provides TypeScript types
- **Centralized**: All API logic in one place
- **Maintainable**: Easy to update endpoints
- **Clean separation**: Frontend and backend are independent

For more details, see:

- Backend API docs: `backend/server/README.md`
- Frontend setup: `README.md`
