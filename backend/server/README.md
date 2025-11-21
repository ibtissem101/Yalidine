# Yalidine Backend Server

Express.js + PostgreSQL backend for the Yalidine Logistics Platform with real-time security monitoring.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Automated Setup (Recommended)

**Windows:**

```bash
setup.bat
```

**Linux/Mac:**

```bash
chmod +x setup.sh
./setup.sh
```

### Manual Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Setup environment variables:**

```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. **Create database:**

```bash
createdb yalidine
```

4. **Initialize database schema:**

```bash
psql -d yalidine -f init-db.sql
```

5. **Start the server:**

Development mode with auto-reload:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Server runs on `http://localhost:3000`

## 📡 API Endpoints

### Parcels

- `GET /api/parcels` - Get all parcels with history and telemetry
- `PUT /api/parcels/:id/status` - Update parcel status

### Security & Tampering

- `GET /api/security/events` - Get all security events and threats
- `POST /api/security/quarantine/:parcelId` - Quarantine a parcel
- `POST /api/security/disable-tag/:parcelId` - Disable RFID tag
- `GET /api/security/stats` - Get security statistics

### Anomalies

- `GET /api/anomalies` - Get all anomalies

### IoT Telemetry

- `POST /api/iot` - Ingest IoT sensor data

### AI Agents

- `POST /api/agent/run` - Execute AI agent reasoning
- `POST /api/query` - Natural language query to database

## 🔌 WebSocket Events

### Client → Server

- `connection` - Client connected

### Server → Client

- `parcel_update` - Parcel status changed
- `security_action` - Security action taken
- `anomaly_alert` - New anomaly detected
- `telemetry_update` - IoT data received

## 🗄️ Database Schema

### Tables

- `parcels` - Parcel information
- `couriers` - Courier/driver data
- `parcel_history` - Status change audit trail
- `iot_telemetry` - IoT sensor readings
- `anomalies` - Security and operational anomalies
- `agent_logs` - AI agent decision logs

## 🔒 Security Features

- Real-time tampering detection
- RFID tag monitoring
- Seal breach detection
- Light exposure alerts
- Shock/impact monitoring
- Unauthorized tag detection

## 🛠️ Development

### Build for production:

```bash
npm run build
```

### Database migrations:

```bash
psql -d yalidine -f schema.sql
```

## 📝 Environment Variables

See `.env.example` for all available configuration options.

## 🧪 Testing

Use tools like Postman or Thunder Client to test the API endpoints.

Example GET request:

```bash
curl http://localhost:3000/api/security/events
```

## 📦 Tech Stack

- Express.js - Web framework
- PostgreSQL - Database
- Socket.IO - Real-time communication
- TypeScript - Type safety
- Google Gemini AI - Intelligent agents
