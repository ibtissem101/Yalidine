-- Drop existing tables if they exist
DROP TABLE IF EXISTS agent_logs CASCADE;
DROP TABLE IF EXISTS iot_telemetry CASCADE;
DROP TABLE IF EXISTS parcel_history CASCADE;
DROP TABLE IF EXISTS anomalies CASCADE;
DROP TABLE IF EXISTS parcels CASCADE;
DROP TABLE IF EXISTS couriers CASCADE;

-- Create couriers table
CREATE TABLE couriers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  vehicle_id VARCHAR(50),
  phone VARCHAR(20),
  current_lat DECIMAL(10, 8),
  current_lng DECIMAL(11, 8),
  status VARCHAR(20) DEFAULT 'IDLE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create parcels table
CREATE TABLE parcels (
  id VARCHAR(50) PRIMARY KEY,
  rfid_tag VARCHAR(100) UNIQUE,
  sender_name VARCHAR(255),
  sender_address TEXT,
  recipient_name VARCHAR(255),
  recipient_address TEXT,
  recipient_phone VARCHAR(20),
  recipient_email VARCHAR(255),
  weight DECIMAL(10, 2),
  dimensions VARCHAR(50),
  cod_amount DECIMAL(10, 2) DEFAULT 0,
  declared_value DECIMAL(10, 2) DEFAULT 0,
  status VARCHAR(50) DEFAULT 'REGISTERED',
  current_location_name VARCHAR(255),
  current_lat DECIMAL(10, 8),
  current_lng DECIMAL(11, 8),
  courier_id VARCHAR(50),
  assigned_to_manifest BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (courier_id) REFERENCES couriers(id) ON DELETE SET NULL
);

-- Create parcel history table
CREATE TABLE parcel_history (
  id SERIAL PRIMARY KEY,
  parcel_id VARCHAR(50) NOT NULL,
  status VARCHAR(50),
  description TEXT,
  location VARCHAR(255),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parcel_id) REFERENCES parcels(id) ON DELETE CASCADE
);

-- Create IoT telemetry table
CREATE TABLE iot_telemetry (
  id SERIAL PRIMARY KEY,
  parcel_id VARCHAR(50) NOT NULL,
  temperature DECIMAL(5, 2),
  humidity DECIMAL(5, 2),
  shock_g DECIMAL(5, 2),
  light_lux DECIMAL(10, 2),
  battery_level DECIMAL(5, 2),
  is_seal_broken BOOLEAN DEFAULT false,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parcel_id) REFERENCES parcels(id) ON DELETE CASCADE
);

-- Create anomalies table
CREATE TABLE anomalies (
  id VARCHAR(50) PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  severity VARCHAR(20),
  parcel_id VARCHAR(50),
  courier_id VARCHAR(50),
  description TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved BOOLEAN DEFAULT false,
  FOREIGN KEY (parcel_id) REFERENCES parcels(id) ON DELETE SET NULL,
  FOREIGN KEY (courier_id) REFERENCES couriers(id) ON DELETE SET NULL
);

-- Create agent logs table
CREATE TABLE agent_logs (
  id SERIAL PRIMARY KEY,
  agent_name VARCHAR(100),
  action_type VARCHAR(50),
  details TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO couriers (id, name, vehicle_id, phone, current_lat, current_lng, status) VALUES
('COU-001', 'Karim Z.', 'VAN-01', '0550123456', 35.7050, -0.6300, 'ACTIVE'),
('COU-002', 'Nadia B.', 'VAN-02', '0550987654', 36.7528, 3.0420, 'IDLE');

INSERT INTO parcels (id, rfid_tag, sender_name, sender_address, recipient_name, recipient_address, recipient_phone, recipient_email, weight, dimensions, cod_amount, declared_value, status, current_location_name, current_lat, current_lng, courier_id, assigned_to_manifest) VALUES
('YL-123456789DZ', 'e280689400005002849a', 'Tech Store Algiers', '123 Didouche Mourad, Algiers', 'Amine Khelif', '456 Oran Seafront, Oran', '+213 555 123 456', 'amine@example.com', 2.5, '30x20x10', 5000, 12000, 'OUT_FOR_DELIVERY', 'Oran, Algeria', 35.6911, -0.6417, 'COU-001', true),
('YL-987654321DZ', 'a1b2c3d4e5f600001111', 'Fashion Nova', 'Setif Mall', 'Sara Benali', 'Constantine City Center', '+213 666 987 654', 'sara@example.com', 0.8, '15x10x5', 0, 3000, 'REGISTERED', 'Setif Hub', 36.1905, 5.4137, NULL, false),
('YL-UNASSIGNED-01', 'ffff0000ffff00001234', 'Unknown', 'Unknown', 'Unknown', 'Unknown', '', '', 1.0, '10x10x10', 0, 0, 'REGISTERED', 'Algiers Central', 36.7528, 3.0420, NULL, false);

INSERT INTO parcel_history (parcel_id, status, description, location) VALUES
('YL-123456789DZ', 'REGISTERED', 'Parcel registered', 'Algiers Hub'),
('YL-123456789DZ', 'IN_TRANSIT', 'Departed Algiers Hub', 'Algiers Hub'),
('YL-123456789DZ', 'OUT_FOR_DELIVERY', 'Out for delivery', 'Oran Center'),
('YL-987654321DZ', 'REGISTERED', 'Parcel registered', 'Setif Hub');

INSERT INTO iot_telemetry (parcel_id, temperature, humidity, shock_g, light_lux, battery_level, is_seal_broken) VALUES
('YL-123456789DZ', 20.5, 45.0, 0.3, 0, 95.0, false),
('YL-987654321DZ', 22.0, 50.0, 2.4, 450, 88.0, true);

INSERT INTO anomalies (id, type, severity, parcel_id, courier_id, description, resolved) VALUES
('AN-001', 'ROUTE_DEVIATION', 'CRITICAL', 'YL-123456789DZ', 'COU-001', 'Vehicle deviated 2.1km from optimal route in Oran sector.', false),
('AN-002', 'LONG_STOP', 'WARNING', NULL, 'COU-002', 'Stationary for > 15 mins at unauthorized location.', true),
('AN-003', 'SECURITY_BREACH', 'CRITICAL', 'YL-987654321DZ', NULL, 'Tamper-evident seal compromised - Light exposure and seal break detected simultaneously', false);
