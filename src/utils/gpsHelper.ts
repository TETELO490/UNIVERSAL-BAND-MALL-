/**
 * GPS & Geolocation helper utility for high-accuracy tracking, validation, and distance math.
 */

export const BANNED_GPS_LAT = -25.3273;
export const BANNED_GPS_LNG = 28.9422; // Gemsbokspruit fake location
export const EXACT_HOUSE_ACCURACY_THRESHOLD = 25; // meters: precise house lock threshold

export function isBannedLocation(lat: number | null | undefined, lng: number | null | undefined): boolean {
  if (lat == null || lng == null) return false;
  return Math.abs(lat - BANNED_GPS_LAT) < 0.005 && Math.abs(lng - BANNED_GPS_LNG) < 0.005;
}

export function isValidCoordinatePair(lat: number | null | undefined, lng: number | null | undefined): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    !(lat === 0 && lng === 0) &&
    !isBannedLocation(lat, lng)
  );
}

export function isExactAccuracy(accuracy: number | null | undefined): boolean {
  return typeof accuracy === 'number' && accuracy < EXACT_HOUSE_ACCURACY_THRESHOLD;
}

export function haversineDistanceMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function parseCoordsFromAddress(address?: string | null): { lat: number; lng: number } | null {
  if (!address) return null;
  const match = address.match(/\(\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*\)/);
  if (!match) return null;
  const lat = parseFloat(match[1]);
  const lng = parseFloat(match[2]);
  return isValidCoordinatePair(lat, lng) ? { lat, lng } : null;
}

export function formatGeolocationError(err: any): string {
  if (!err) return 'GPS signal unavailable. Please ensure location is enabled.';
  const code = err.code;
  if (code === 1) {
    return 'Location permission denied. Please allow location in device/browser settings.';
  }
  if (code === 2) {
    return 'Position unavailable. Please step outside under an open sky for satellite lock.';
  }
  if (code === 3) {
    return 'GPS request timed out. Please step outside or drag the pin on the map.';
  }
  return err.message || 'GPS signal unavailable.';
}
