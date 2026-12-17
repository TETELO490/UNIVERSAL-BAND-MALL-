import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import { X, MapPin, Navigation, Crosshair, Radio, MessageSquare, Phone } from 'lucide-react';
import { ensureLocationPermission } from '../../utils/nativePermissions';
import { db, doc, onSnapshot } from '../../supabase';
import {
  formatDistance,
  formatGeolocationError,
  haversineDistanceMeters,
  isBannedLocation,
  isValidCoordinatePair,
} from '../../utils/gpsHelper';

interface DriverMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId?: string;
  orderNumber?: string;
  orderStatus?: string;
  storeLat?: number;
  storeLng?: number;
  customerLat?: number;
  customerLng?: number;
  driverLat?: number;
  driverLng?: number;
  storeLabel?: string;
  customerLabel?: string;
  viewerRole?: 'driver' | 'customer';
  driverName?: string;
  driverPlate?: string;
  driverPhone?: string;
  driverLocationUpdatedAt?: string;
  onDriverLocationUpdate?: (coords: { lat: number; lng: number; accuracy?: number }) => void;
  onOpenChat?: () => void;
  unreadChatCount?: number;
}

interface LatLng {
  lat: number;
  lng: number;
}

async function fetchOsrmRoute(from: LatLng, to: LatLng): Promise<[number, number][] | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    const coords = data?.routes?.[0]?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;
    return coords.map((pt: [number, number]) => [pt[1], pt[0]]);
  } catch {
    return null;
  }
}

export const DriverMapModal: React.FC<DriverMapModalProps> = ({
  isOpen,
  onClose,
  orderId,
  orderNumber,
  orderStatus,
  storeLat,
  storeLng,
  customerLat,
  customerLng,
  driverLat,
  driverLng,
  storeLabel,
  customerLabel,
  viewerRole = 'driver',
  driverName,
  driverPlate,
  driverPhone,
  driverLocationUpdatedAt,
  onDriverLocationUpdate,
  onOpenChat,
  unreadChatCount = 0,
}) => {
  const isCustomerView = viewerRole === 'customer';
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const shopMarkerRef = useRef<L.Marker | null>(null);
  const customerMarkerRef = useRef<L.Marker | null>(null);
  const driverMarkerRef = useRef<L.Marker | null>(null);
  const leg1LineRef = useRef<L.Polyline | null>(null);
  const leg2LineRef = useRef<L.Polyline | null>(null);

  const [isMapReady, setIsMapReady] = useState<boolean>(false);
  const fittedStageRef = useRef<'none' | 'endpoints' | 'full'>('none');
  const latestWatchFixRef = useRef<{ lat: number; lng: number; accuracy?: number; ts: number } | null>(null);
  const lastOsrmDriverOriginRef = useRef<{ lat: number; lng: number; ts: number } | null>(null);
  const lastOsrmShopCustomerKeyRef = useRef<string>('');
  const leg1RoadCoordsRef = useRef<[number, number][] | null>(null);
  const leg2RoadCoordsRef = useRef<[number, number][] | null>(null);
  const onDriverLocRef = useRef(onDriverLocationUpdate);
  onDriverLocRef.current = onDriverLocationUpdate;

  const hasValidStore = isValidCoordinatePair(storeLat, storeLng);
  const hasValidCustomer = isValidCoordinatePair(customerLat, customerLng);
  const [syncedOrderStatus, setSyncedOrderStatus] = useState<string | undefined>(orderStatus);
  useEffect(() => {
    setSyncedOrderStatus(orderStatus);
  }, [orderStatus]);
  const effectiveStatus = syncedOrderStatus || orderStatus;
  const isPickedUpFromShop = effectiveStatus === 'out_for_delivery' || effectiveStatus === 'collected_by_driver';

  const [liveDriverCoords, setLiveDriverCoords] = useState<{ lat: number; lng: number; accuracy?: number } | null>(
    isValidCoordinatePair(driverLat, driverLng)
      ? { lat: driverLat as number, lng: driverLng as number }
      : null
  );
  const [geoStatus, setGeoStatus] = useState<string>(
    isCustomerView ? 'Connecting to driver live GPS...' : 'Acquiring live GPS...'
  );
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>(
    driverLocationUpdatedAt
      ? new Date(driverLocationUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : ''
  );
  const [followDriver, setFollowDriver] = useState<boolean>(isCustomerView);

  // Sync incoming driver coords (especially critical for real-time customer viewer)
  useEffect(() => {
    if (isValidCoordinatePair(driverLat, driverLng)) {
      setLiveDriverCoords({ lat: driverLat as number, lng: driverLng as number });
      if (isCustomerView) {
        setGeoStatus(driverName ? `${driverName} • Live GPS active` : 'Driver live GPS active');
        if (driverLocationUpdatedAt) {
          setLastUpdatedTime(
            new Date(driverLocationUpdatedAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })
          );
        }
      }
    } else if (isCustomerView) {
      setGeoStatus(
        effectiveStatus === 'driver_assigned' || isPickedUpFromShop
          ? 'Waiting for driver GPS signal...'
          : 'Tracking starts once a driver accepts your delivery'
      );
    }
  }, [driverLat, driverLng, driverLocationUpdatedAt, isCustomerView, driverName, effectiveStatus, isPickedUpFromShop]);

  // Direct document listener in customer viewer mode so map reflects driver moves immediately
  useEffect(() => {
    if (!isOpen || !isCustomerView || !orderId) return;
    const unsub = onSnapshot(
      doc(db, 'mall_orders', orderId),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as any;
        if (data?.status) setSyncedOrderStatus(data.status);
        if (isValidCoordinatePair(data?.driverLat, data?.driverLng)) {
          setLiveDriverCoords({ lat: data.driverLat, lng: data.driverLng });
          setGeoStatus(
            data?.deliveryDriverName
              ? `${data.deliveryDriverName} • Live GPS active`
              : 'Driver live GPS active'
          );
          const ts = data?.driverLocationUpdatedAt || new Date().toISOString();
          setLastUpdatedTime(
            new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          );
        }
      },
      () => {}
    );
    return () => unsub();
  }, [isOpen, isCustomerView, orderId]);

  // Continuous 5-second live GPS tracker (DRIVER ONLY — never overwrite driver GPS from customer device)
  useEffect(() => {
    if (!isOpen || isCustomerView) return;

    let cancelled = false;
    let watchId: number | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const applyDriverFix = (lat: number, lng: number, accuracy?: number) => {
      if (cancelled || !isValidCoordinatePair(lat, lng)) return;
      const next = { lat, lng, accuracy };
      setLiveDriverCoords(next);
      setLastUpdatedTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setGeoStatus(
        typeof accuracy === 'number'
          ? `Live GPS (±${Math.round(accuracy)}m)`
          : 'Live GPS active'
      );
      onDriverLocRef.current?.(next);
    };

    const pollFreshPosition = () => {
      if (cancelled || typeof navigator === 'undefined' || !navigator.geolocation) return;

      // Also emit watchPosition fix immediately if obtained in the last 4.5s, while requesting a fresh poll
      const recentWatch = latestWatchFixRef.current;
      if (recentWatch && Date.now() - recentWatch.ts < 4500) {
        applyDriverFix(recentWatch.lat, recentWatch.lng, recentWatch.accuracy);
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acc = pos.coords.accuracy;
          if (isBannedLocation(lat, lng)) {
            if (!cancelled) setGeoStatus('Fake location blocked — step outside for real GPS');
            return;
          }
          latestWatchFixRef.current = { lat, lng, accuracy: acc, ts: Date.now() };
          applyDriverFix(lat, lng, acc);
        },
        (err) => {
          if (!cancelled && !latestWatchFixRef.current) {
            setGeoStatus(formatGeolocationError(err));
          }
        },
        { enableHighAccuracy: true, timeout: 4500, maximumAge: 0 }
      );
    };

    void (async () => {
      const perm = await ensureLocationPermission();
      if (!perm.granted) {
        if (!cancelled) {
          setGeoStatus(perm.message || 'Location permission required for live tracking.');
        }
        return;
      }

      if (cancelled || typeof navigator === 'undefined' || !navigator.geolocation) {
        if (!cancelled) setGeoStatus('GPS is not supported on this device.');
        return;
      }

      // 1. Immediate fix + continuous watchPosition
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acc = pos.coords.accuracy;
          if (isBannedLocation(lat, lng)) return;
          const isFirstFix = !latestWatchFixRef.current;
          latestWatchFixRef.current = { lat, lng, accuracy: acc, ts: Date.now() };
          if (isFirstFix) {
            applyDriverFix(lat, lng, acc);
          }
        },
        (err) => {
          if (!cancelled && !latestWatchFixRef.current) {
            setGeoStatus(formatGeolocationError(err));
          }
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
      );

      pollFreshPosition();

      // 2. Strict 5-second location update cycle
      intervalId = setInterval(() => {
        pollFreshPosition();
      }, 5000);
    })();

    return () => {
      cancelled = true;
      if (watchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isOpen, isCustomerView]);

  // Helper to fit all active points nicely
  const fitAllRoutePoints = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;

    const pts: [number, number][] = [];
    const hasDriver = Boolean(liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng));
    if (hasDriver && liveDriverCoords) {
      pts.push([liveDriverCoords.lat, liveDriverCoords.lng]);
    }
    if (hasValidStore) {
      pts.push([storeLat as number, storeLng as number]);
    }
    if (hasValidCustomer) {
      pts.push([customerLat as number, customerLng as number]);
    }

    if (pts.length >= 2) {
      map.fitBounds(L.latLngBounds(pts), { padding: [46, 46], maxZoom: 17 });
      fittedStageRef.current = hasDriver ? 'full' : 'endpoints';
    } else if (pts.length === 1) {
      map.setView(pts[0], 16);
      fittedStageRef.current = hasDriver ? 'full' : 'endpoints';
    }
  }, [liveDriverCoords, hasValidStore, hasValidCustomer, storeLat, storeLng, customerLat, customerLng]);

  const initialCenter: [number, number] | null =
    liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng)
      ? [liveDriverCoords.lat, liveDriverCoords.lng]
      : hasValidStore
      ? [storeLat as number, storeLng as number]
      : hasValidCustomer
      ? [customerLat as number, customerLng as number]
      : null;

  // Initialize Leaflet map ONCE as soon as at least one real GPS coordinate is available
  useEffect(() => {
    if (!isOpen) {
      fittedStageRef.current = 'none';
      lastOsrmDriverOriginRef.current = null;
      lastOsrmShopCustomerKeyRef.current = '';
      leg1RoadCoordsRef.current = null;
      leg2RoadCoordsRef.current = null;
      setIsMapReady(false);
      return;
    }

    if (!initialCenter || mapRef.current || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 15,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    mapRef.current = map;
    setIsMapReady(true);

    setTimeout(() => {
      try {
        map.invalidateSize();
      } catch {}
    }, 120);
  }, [isOpen, Boolean(initialCenter)]);

  // Cleanup map only when modal closes or unmounts
  useEffect(() => {
    if (isOpen) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }
    shopMarkerRef.current = null;
    customerMarkerRef.current = null;
    driverMarkerRef.current = null;
    leg1LineRef.current = null;
    leg2LineRef.current = null;
    setIsMapReady(false);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      shopMarkerRef.current = null;
      customerMarkerRef.current = null;
      driverMarkerRef.current = null;
      leg1LineRef.current = null;
      leg2LineRef.current = null;
    };
  }, []);

  // Smoothly update markers & Driver -> Shop -> Customer route on every coordinate or status update
  useEffect(() => {
    const map = mapRef.current;
    if (!isOpen || !map) return;

    let cancelled = false;

    const shopPos: LatLng | null = hasValidStore
      ? { lat: storeLat as number, lng: storeLng as number }
      : null;
    const customerPos: LatLng | null = hasValidCustomer
      ? { lat: customerLat as number, lng: customerLng as number }
      : null;
    const driverPos: LatLng | null =
      liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng)
        ? { lat: liveDriverCoords.lat, lng: liveDriverCoords.lng }
        : null;

    const buildSafePopupContent = (heading: string, labelText: string): HTMLDivElement => {
      const container = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = heading;
      container.appendChild(strong);
      container.appendChild(document.createElement('br'));
      container.appendChild(document.createTextNode(labelText));
      return container;
    };

    // 1. Shop marker
    if (shopPos) {
      if (!shopMarkerRef.current) {
        const shopIcon = L.divIcon({
          className: 'shop-marker',
          html: `<div style="background-color:#D32F2F;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid white;box-shadow:0 4px 12px rgba(211,47,47,0.45);transform:translate(-50%,-50%);">🏪</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
        shopMarkerRef.current = L.marker([shopPos.lat, shopPos.lng], { icon: shopIcon })
          .addTo(map)
          .bindPopup(buildSafePopupContent('SHOP PICKUP', storeLabel || 'Registered Shop'));
      } else {
        shopMarkerRef.current.setLatLng([shopPos.lat, shopPos.lng]);
      }
    }

    // 2. Customer marker
    if (customerPos) {
      if (!customerMarkerRef.current) {
        const customerIcon = L.divIcon({
          className: 'customer-marker',
          html: `<div style="background-color:#10B981;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid white;box-shadow:0 4px 12px rgba(16,185,129,0.45);transform:translate(-50%,-50%);">🏠</div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });
        customerMarkerRef.current = L.marker([customerPos.lat, customerPos.lng], { icon: customerIcon })
          .addTo(map)
          .bindPopup(buildSafePopupContent('CUSTOMER DROP-OFF', customerLabel || 'Customer Location'));
      } else {
        customerMarkerRef.current.setLatLng([customerPos.lat, customerPos.lng]);
      }
    }

    // 3. Driver marker (smoothly moves every 5s)
    if (driverPos) {
      if (!driverMarkerRef.current) {
        const driverIcon = L.divIcon({
          className: 'driver-marker',
          html: `<div style="background-color:#0D47A1;color:white;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;border:3px solid #FACC15;box-shadow:0 0 0 6px rgba(13,71,161,0.22),0 6px 14px rgba(13,71,161,0.55);transform:translate(-50%,-50%);">🛵</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });
        driverMarkerRef.current = L.marker([driverPos.lat, driverPos.lng], {
          icon: driverIcon,
          zIndexOffset: 1000,
        })
          .addTo(map)
          .bindPopup(
            isCustomerView
              ? buildSafePopupContent('DRIVER LIVE', driverName || 'Assigned Courier')
              : buildSafePopupContent('YOU (DRIVER — LIVE)', driverName || 'Courier')
          );
      } else {
        driverMarkerRef.current.setLatLng([driverPos.lat, driverPos.lng]);
      }

      if (followDriver) {
        map.panTo([driverPos.lat, driverPos.lng], { animate: true });
      }
    }

    // 4. Draw Route Polylines:
    //    Before pickup confirmation at store:
    //      Leg 1: Driver -> Shop (solid Limpopo Blue #0D47A1)
    //      Leg 2: Shop -> Customer (emerald #10B981 dashed/solid so driver immediately sees full Driver -> Shop -> Customer route)
    //    After store handover (out_for_delivery):
    //      Leg 1: Driver -> Customer (active bright Emerald #10B981)
    //      Leg 2: Shop -> Customer reference (subtle dashed slate)
    const drawPolylines = () => {
      if (cancelled || !mapRef.current) return;

      const leg1Start = driverPos;
      const leg1End = isPickedUpFromShop ? customerPos : shopPos || customerPos;
      const leg2Start = shopPos;
      const leg2End = customerPos;

      // Leg 1 polyline (Driver -> active destination: Shop first, or Customer after pickup)
      if (leg1Start && leg1End) {
        const coords: [number, number][] = leg1RoadCoordsRef.current
          ? [[leg1Start.lat, leg1Start.lng], ...leg1RoadCoordsRef.current.slice(1)]
          : [
              [leg1Start.lat, leg1Start.lng],
              [leg1End.lat, leg1End.lng],
            ];
        const color = isPickedUpFromShop ? '#10B981' : '#0D47A1';
        if (!leg1LineRef.current) {
          leg1LineRef.current = L.polyline(coords, {
            color,
            weight: 5,
            opacity: 0.92,
          }).addTo(mapRef.current);
        } else {
          leg1LineRef.current.setLatLngs(coords);
          leg1LineRef.current.setStyle({ color, weight: 5, opacity: 0.92, dashArray: undefined });
        }
      } else if (leg1LineRef.current) {
        leg1LineRef.current.remove();
        leg1LineRef.current = null;
      }

      // Leg 2 polyline (Shop -> Customer)
      if (leg2Start && leg2End) {
        const coords: [number, number][] = leg2RoadCoordsRef.current || [
          [leg2Start.lat, leg2Start.lng],
          [leg2End.lat, leg2End.lng],
        ];
        const color = isPickedUpFromShop ? '#64748B' : '#10B981';
        const weight = isPickedUpFromShop ? 3 : 4.5;
        const opacity = isPickedUpFromShop ? 0.5 : 0.9;
        const dashArray = isPickedUpFromShop ? '6, 8' : '10, 6';

        if (!leg2LineRef.current) {
          leg2LineRef.current = L.polyline(coords, {
            color,
            weight,
            opacity,
            dashArray,
          }).addTo(mapRef.current);
        } else {
          leg2LineRef.current.setLatLngs(coords);
          leg2LineRef.current.setStyle({ color, weight, opacity, dashArray });
        }
      } else if (leg2LineRef.current) {
        leg2LineRef.current.remove();
        leg2LineRef.current = null;
      }
    };

    drawPolylines();

    // Auto-fit bounds when endpoints load, and refit once when driver GPS first locks
    if (driverPos && fittedStageRef.current !== 'full') {
      fitAllRoutePoints();
    } else if (!driverPos && fittedStageRef.current === 'none') {
      fitAllRoutePoints();
    }

    // Fetch real road geometry from OSRM (throttled so 5s ticks stay fast & smooth)
    void (async () => {
      const leg1Start = driverPos;
      const leg1End = isPickedUpFromShop ? customerPos : shopPos || customerPos;

      if (leg1Start && leg1End) {
        const prevOrigin = lastOsrmDriverOriginRef.current;
        const movedMeters = prevOrigin ? haversineDistanceMeters(prevOrigin, leg1Start) : Infinity;
        const ageMs = prevOrigin ? Date.now() - prevOrigin.ts : Infinity;

        if (movedMeters >= 25 || ageMs >= 15000 || !leg1RoadCoordsRef.current) {
          lastOsrmDriverOriginRef.current = { lat: leg1Start.lat, lng: leg1Start.lng, ts: Date.now() };
          const roadPts = await fetchOsrmRoute(leg1Start, leg1End);
          if (!cancelled && roadPts) {
            leg1RoadCoordsRef.current = roadPts;
            drawPolylines();
          }
        }
      }

      if (shopPos && customerPos) {
        const key = `${shopPos.lat.toFixed(5)},${shopPos.lng.toFixed(5)}->${customerPos.lat.toFixed(5)},${customerPos.lng.toFixed(5)}`;
        if (lastOsrmShopCustomerKeyRef.current !== key || !leg2RoadCoordsRef.current) {
          lastOsrmShopCustomerKeyRef.current = key;
          const roadPts = await fetchOsrmRoute(shopPos, customerPos);
          if (!cancelled && roadPts) {
            leg2RoadCoordsRef.current = roadPts;
            drawPolylines();
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    isMapReady,
    liveDriverCoords,
    hasValidStore,
    hasValidCustomer,
    storeLat,
    storeLng,
    customerLat,
    customerLng,
    storeLabel,
    customerLabel,
    isPickedUpFromShop,
    followDriver,
    fitAllRoutePoints,
  ]);

  if (!isOpen) return null;

  const driverPoint = liveDriverCoords && isValidCoordinatePair(liveDriverCoords.lat, liveDriverCoords.lng)
    ? { lat: liveDriverCoords.lat, lng: liveDriverCoords.lng }
    : null;
  const shopPoint = hasValidStore ? { lat: storeLat as number, lng: storeLng as number } : null;
  const customerPoint = hasValidCustomer ? { lat: customerLat as number, lng: customerLng as number } : null;

  const distDriverToShop = driverPoint && shopPoint ? formatDistance(haversineDistanceMeters(driverPoint, shopPoint)) : '—';
  const distShopToCustomer = shopPoint && customerPoint ? formatDistance(haversineDistanceMeters(shopPoint, customerPoint)) : '—';
  const distDriverToCustomer = driverPoint && customerPoint ? formatDistance(haversineDistanceMeters(driverPoint, customerPoint)) : '—';

  const fullRouteMapsUrl =
    shopPoint && customerPoint
      ? `https://www.google.com/maps/dir/?api=1&${
          driverPoint ? `origin=${driverPoint.lat},${driverPoint.lng}&` : ''
        }waypoints=${shopPoint.lat},${shopPoint.lng}&destination=${customerPoint.lat},${customerPoint.lng}`
      : customerPoint
      ? `https://www.google.com/maps/dir/?api=1&destination=${customerPoint.lat},${customerPoint.lng}`
      : shopPoint
      ? `https://www.google.com/maps/dir/?api=1&destination=${shopPoint.lat},${shopPoint.lng}`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(customerLabel || storeLabel || '')}`;

  const storeMapsUrl = shopPoint
    ? `https://www.google.com/maps/dir/?api=1&destination=${shopPoint.lat},${shopPoint.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(storeLabel || '')}`;

  const customerMapsUrl = customerPoint
    ? `https://www.google.com/maps/dir/?api=1&destination=${customerPoint.lat},${customerPoint.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(customerLabel || '')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-md bg-white text-black rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[92vh] border border-gray-200">
        {/* Header */}
        <div className="bg-[#0D47A1] text-white px-4 py-3 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-sm">
                {isCustomerView
                  ? orderNumber
                    ? `Live Driver • ${orderNumber}`
                    : 'Live Driver Tracker'
                  : orderNumber
                  ? `Route • ${orderNumber}`
                  : 'Live Delivery Route'}
              </h2>
              <span className="bg-emerald-400 text-black text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                <Radio className="w-2.5 h-2.5 animate-pulse" />
                {isCustomerView ? 'LIVE TRACK' : '5s LIVE GPS'}
              </span>
            </div>
            <p className="text-[10px] text-blue-100 mt-0.5">
              {isCustomerView
                ? isPickedUpFromShop
                  ? `${driverName || 'Your driver'} is on the way to you`
                  : `${driverName || 'Driver'} is heading to ${storeLabel || 'the store'}`
                : isPickedUpFromShop
                ? 'Active Leg: Driver 🛵 → Customer 🏠'
                : 'Full Route: Driver 🛵 → Shop 🏪 → Customer 🏠'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {onOpenChat && (
              <button
                type="button"
                onClick={onOpenChat}
                className="relative px-2.5 py-1.5 rounded-full bg-[#FACC15] hover:bg-yellow-300 text-black font-black text-[10px] flex items-center gap-1 cursor-pointer shadow"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat / VN</span>
                {unreadChatCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#D32F2F] text-white text-[9px] font-black">
                    {unreadChatCount}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live GPS & Route Leg Summary Bar */}
        <div className="bg-gray-900 text-white px-3.5 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold text-emerald-300">{geoStatus}</span>
            {lastUpdatedTime && (
              <span className="text-[10px] text-gray-400 font-mono">({lastUpdatedTime})</span>
            )}
          </div>
          <div className="flex items-center gap-2 font-bold text-[10px]">
            {!isPickedUpFromShop && (
              <span className="bg-blue-600/40 border border-blue-400/40 px-2 py-0.5 rounded-md">
                🛵→🏪 {distDriverToShop}
              </span>
            )}
            <span className="bg-emerald-600/40 border border-emerald-400/40 px-2 py-0.5 rounded-md">
              {isPickedUpFromShop ? `🛵→🏠 ${distDriverToCustomer}` : `🏪→🏠 ${distShopToCustomer}`}
            </span>
          </div>
        </div>

        {/* Warning if shop or customer pin is missing */}
        {(!hasValidStore || !hasValidCustomer) && (
          <div className="bg-amber-50 border-b border-amber-200 px-3.5 py-2 text-[11px] text-amber-900 font-bold shrink-0">
            {!hasValidStore && !hasValidCustomer
              ? '⚠️ Shop and Customer GPS pins are missing on this order.'
              : !hasValidStore
              ? '⚠️ Shop GPS pin not registered yet.'
              : '⚠️ Customer GPS pin not saved on this order.'}
          </div>
        )}

        {/* Map Canvas + Floating Controls */}
        <div className="relative flex-1 w-full bg-gray-100">
          <div ref={mapContainerRef} className="w-full h-full" />
          {!initialCenter && (
            <div className="absolute inset-0 z-[500] bg-gray-900/85 text-white flex flex-col items-center justify-center p-6 text-center space-y-2">
              <Radio className="w-8 h-8 text-[#FACC15] animate-pulse" />
              <p className="text-sm font-black">
                {isCustomerView ? 'Waiting for Driver Live Location...' : 'Locking Your Real GPS Location...'}
              </p>
              <p className="text-xs text-gray-300 max-w-xs">{geoStatus}</p>
            </div>
          )}

          {/* Floating Map Legend */}
          <div className="absolute top-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur-xs border border-gray-200 rounded-xl px-2.5 py-1.5 shadow-md text-[10px] font-bold space-y-0.5">
            <div className="flex items-center gap-1.5 text-[#0D47A1]">
              <span>🛵</span>
              <span>
                {isCustomerView
                  ? `Driver: ${driverName || 'Courier'}`
                  : 'You (Live every 5s)'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[#D32F2F]">
              <span>🏪</span>
              <span className="truncate max-w-[140px]">Shop: {storeLabel || 'Pickup'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700">
              <span>🏠</span>
              <span className="truncate max-w-[140px]">
                {isCustomerView ? 'Your Drop-off' : `Customer: ${customerLabel || 'Drop-off'}`}
              </span>
            </div>
          </div>

          {/* Floating Recenter & Follow Buttons */}
          <div className="absolute bottom-3 right-3 z-[400] flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFollowDriver(false);
                fitAllRoutePoints();
              }}
              className="px-2.5 py-1.5 bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 rounded-xl shadow-md text-[10px] font-black flex items-center gap-1 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5 text-[#0D47A1]" />
              <span>Fit Full Route</span>
            </button>
            <button
              type="button"
              onClick={() => setFollowDriver((prev) => !prev)}
              className={`px-2.5 py-1.5 border rounded-xl shadow-md text-[10px] font-black flex items-center gap-1 cursor-pointer ${
                followDriver
                  ? 'bg-[#0D47A1] text-white border-[#0D47A1]'
                  : 'bg-white text-gray-800 border-gray-300'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{followDriver ? 'Following Driver' : 'Follow Driver'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Action Bar */}
        {isCustomerView ? (
          <div className="p-3 bg-gray-50 border-t border-gray-200 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs px-1">
              <div className="min-w-0">
                <span className="font-black text-gray-900 block truncate">
                  {driverName ? `${driverName} (${driverPlate || 'Courier'})` : 'Assigning Driver...'}
                </span>
                <span className="text-[11px] text-gray-600 block">
                  {driverPoint && customerPoint
                    ? `Approx. ${distDriverToCustomer} away from your drop-off`
                    : isPickedUpFromShop
                    ? 'Parcel collected from store — heading to you'
                    : 'Driver heading to store to collect your order'}
                </span>
              </div>
              {driverPhone && (
                <a
                  href={`tel:${driverPhone}`}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              )}
            </div>
            {onOpenChat && (
              <button
                type="button"
                onClick={onOpenChat}
                className="w-full py-2.5 px-4 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow"
              >
                <MessageSquare className="w-4 h-4 text-[#FACC15]" />
                <span>
                  Chat & Send Voice Notes to Driver
                  {unreadChatCount > 0 ? ` (${unreadChatCount} new)` : ''}
                </span>
              </button>
            )}
          </div>
        ) : (
          <div className="p-3 bg-gray-50 border-t border-gray-200 space-y-2 shrink-0">
            <div className="flex gap-2">
              <a
                href={storeMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-[#D32F2F] hover:bg-red-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>1. To Shop</span>
              </a>
              <a
                href={customerMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 bg-[#10B981] hover:bg-emerald-600 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>2. To Customer</span>
              </a>
            </div>

            <div className="flex gap-2">
              {!isPickedUpFromShop && shopPoint && customerPoint && (
                <a
                  href={fullRouteMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 bg-[#0D47A1] hover:bg-blue-900 text-white font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>Full Route (Maps)</span>
                </a>
              )}
              {onOpenChat && (
                <button
                  type="button"
                  onClick={onOpenChat}
                  className="flex-1 py-2 px-3 bg-[#FACC15] hover:bg-yellow-400 text-black font-black text-[11px] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>
                    Customer Chat / VN{unreadChatCount > 0 ? ` (${unreadChatCount})` : ''}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
