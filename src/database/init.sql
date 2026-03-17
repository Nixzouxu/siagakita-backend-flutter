-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create spatial indexes for geospatial queries
-- These supplement Prisma's standard indexes with PostGIS-specific spatial indexes

-- Location History spatial index (for finding nearby locations)
CREATE INDEX IF NOT EXISTS idx_location_history_spatial 
ON location_history USING GIST (
  ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);

-- SOS Alerts spatial index (for finding nearby SAR officers)
CREATE INDEX IF NOT EXISTS idx_sos_alerts_spatial 
ON sos_alerts USING GIST (
  ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);

-- Evacuation Points spatial index
CREATE INDEX IF NOT EXISTS idx_evacuation_points_spatial 
ON evacuation_points USING GIST (
  ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
);

-- Users last known location spatial index (for finding nearby SAR officers)
CREATE INDEX IF NOT EXISTS idx_users_last_location_spatial 
ON users USING GIST (
  ST_SetSRID(ST_MakePoint(last_longitude, last_latitude), 4326)
) WHERE last_latitude IS NOT NULL AND last_longitude IS NOT NULL;

-- Function to find nearby users within a radius (in kilometers)
CREATE OR REPLACE FUNCTION find_nearby_users(
  p_latitude DOUBLE PRECISION,
  p_longitude DOUBLE PRECISION,
  p_radius_km DOUBLE PRECISION,
  p_role TEXT DEFAULT 'SAR_OFFICER'
)
RETURNS TABLE (
  user_id TEXT,
  full_name TEXT,
  fcm_token TEXT,
  distance_km DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id::TEXT,
    u.full_name,
    u.fcm_token,
    (ST_DistanceSphere(
      ST_SetSRID(ST_MakePoint(u.last_longitude, u.last_latitude), 4326),
      ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)
    ) / 1000.0) AS distance_km
  FROM users u
  WHERE u.role = p_role::\"UserRole\"
    AND u.is_active = true
    AND u.last_latitude IS NOT NULL
    AND u.last_longitude IS NOT NULL
    AND u.fcm_token IS NOT NULL
    AND ST_DWithin(
      ST_SetSRID(ST_MakePoint(u.last_longitude, u.last_latitude), 4326)::geography,
      ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography,
      p_radius_km * 1000
    )
  ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;

-- Function to find nearby evacuation points
CREATE OR REPLACE FUNCTION find_nearby_evacuation_points(
  p_latitude DOUBLE PRECISION,
  p_longitude DOUBLE PRECISION,
  p_radius_km DOUBLE PRECISION DEFAULT 10
)
RETURNS TABLE (
  point_id TEXT,
  name TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  type TEXT,
  address TEXT,
  capacity INTEGER,
  phone TEXT,
  distance_km DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ep.id::TEXT,
    ep.name,
    ep.latitude,
    ep.longitude,
    ep.type,
    ep.address,
    ep.capacity,
    ep.phone,
    (ST_DistanceSphere(
      ST_SetSRID(ST_MakePoint(ep.longitude, ep.latitude), 4326),
      ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)
    ) / 1000.0) AS distance_km
  FROM evacuation_points ep
  WHERE ep.is_active = true
    AND ST_DWithin(
      ST_SetSRID(ST_MakePoint(ep.longitude, ep.latitude), 4326)::geography,
      ST_SetSRID(ST_MakePoint(p_longitude, p_latitude), 4326)::geography,
      p_radius_km * 1000
    )
  ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;
