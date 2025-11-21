# Yalidine Backend - Quick Start Guide

## ✅ What You Have

A complete Express.js + PostgreSQL backend with:

- ✅ REST API endpoints for security monitoring
- ✅ Real-time WebSocket communication
- ✅ PostgreSQL database schema
- ✅ TypeScript configuration
- ✅ Development environment setup
- ✅ Sample data included

## 🚀 Get Started in 3 Steps

### Step 1: Install PostgreSQL (if not installed)

Download from: https://www.postgresql.org/download/

### Step 2: Run Setup Script

Open PowerShell in the `server` folder and run:

```powershell
.\setup.bat
```

This will:

1. Install all npm dependencies
2. Create .env configuration file
3. Guide you through database setup
4. Start the development server

### Step 3: Test the API

Once the server is running, test it:

```bash
curl http://localhost:3000/api/security/events
```

## 📁 Project Structure

```
server/
├── index.ts              # Main Express server with all endpoints
├── db.ts                 # PostgreSQL connection pool
├── init-db.sql          # Database schema + sample data
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── .env.example         # Environment variables template
├── setup.bat            # Windows setup script
├── setup.sh             # Linux/Mac setup script
└── README.md            # Full documentation
```

## 🔌 Available Endpoints

### Security Monitoring

- `GET /api/security/events` - Get all security threats
- `POST /api/security/quarantine/:parcelId` - Quarantine a parcel
- `POST /api/security/disable-tag/:parcelId` - Disable RFID tag
- `GET /api/security/stats` - Security statistics

### Parcels

- `GET /api/parcels` - Get all parcels
- `PUT /api/parcels/:id/status` - Update parcel status

### Anomalies

- `GET /api/anomalies` - Get all anomalies

### IoT

- `POST /api/iot` - Ingest sensor data

## 🔧 Common Commands

```bash
npm run dev         # Start development server with auto-reload
npm start          # Start production server
npm run build      # Compile TypeScript to JavaScript
npm run db:init    # Initialize/reset database
```

## 🐛 Troubleshooting

**Database connection error?**

- Check PostgreSQL is running
- Verify credentials in `.env` file
- Ensure database "yalidine" exists

**Port 3000 already in use?**

- Change PORT in `.env` file

**Dependencies missing?**

- Run `npm install` in server folder

## 📚 Next Steps

1. Start the backend server
2. Update your React frontend to use real API endpoints instead of mockDb
3. Test security monitoring features
4. Customize endpoints as needed

## 🔗 Connect Frontend

In your React app, replace mock data calls with:

```typescript
// Instead of: db.getAllParcels()
const response = await fetch("http://localhost:3000/api/parcels");
const parcels = await response.json();

// Instead of: db.getAnomalies()
const response = await fetch("http://localhost:3000/api/security/events");
const events = await response.json();
```

## 💡 Tips

- Use Postman or Thunder Client to test APIs
- Check server logs for debugging
- Database sample data is automatically loaded
- WebSocket events enable real-time updates
