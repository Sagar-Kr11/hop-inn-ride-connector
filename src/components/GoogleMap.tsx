import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps } from "@/lib/googleMaps";

interface GoogleMapProps {
  className?: string;
  center?: { lat: number; lng: number };
  zoom?: number;
  onPinSelect?: (point: { lat: number; lng: number }) => void;
  markers?: { lat: number; lng: number; label?: string; title?: string }[];
}

const DEFAULT_CENTER = { lat: 23.2599, lng: 77.4126 }; // Bhopal

// Muted cream/charcoal map style — keeps yellow markers as the only saturated pop.
// Base is a warm off-white (matches --background cream), roads light gray,
// water soft blue-gray, parks muted sage, most default POI icons hidden.
const HOP_INN_MAP_STYLES: any[] = [
  { elementType: "geometry", stylers: [{ color: "#f5efe0" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4a4a4a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f5efe0" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#c9c1ad" }] },
  { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },
  { featureType: "administrative.neighborhood", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#c8d6bf" }] },
  { featureType: "poi.park", elementType: "labels.text", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#ebe4d1" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#e0d6ba" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#d1c59f" }] },
  { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#7a7364" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#b8c5cc" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#5c6b73" }] },
] as any;

const GoogleMap = ({
  className = "",
  center = DEFAULT_CENTER,
  zoom = 14,
  markers = [],
  onPinSelect,
}: GoogleMapProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRefs = useRef<any[]>([]);
  const pinRef = useRef(onPinSelect);
  pinRef.current = onPinSelect;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !containerRef.current) return;
        const g = (window as any).google;
        mapRef.current = new g.maps.Map(containerRef.current, {
          center,
          zoom,
          disableDefaultUI: false,
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          styles: HOP_INN_MAP_STYLES,
          clickableIcons: false,
          gestureHandling: "cooperative",
        });
        mapRef.current.addListener("click", (e: any) => { if (e.latLng) pinRef.current?.({ lat: e.latLng.lat(), lng: e.latLng.lng() }); });
        setReady(true);
      })
      .catch((e) => setError(e.message));
    return () => {
      cancelled = true;
      markerRefs.current.forEach((m) => m.setMap(null));
      if (mapRef.current) (window as any).google?.maps.event.clearInstanceListeners(mapRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setCenter(center);
    mapRef.current.setZoom(zoom);
  }, [center.lat, center.lng, zoom, ready]);

  useEffect(() => {
    const g = (window as any).google;
    if (!g || !mapRef.current) return;
    markerRefs.current.forEach((m) => m.setMap(null));
    markerRefs.current = markers.map(
      (m) =>
        new g.maps.Marker({
          position: { lat: m.lat, lng: m.lng },
          map: mapRef.current,
          label: m.label
            ? { text: m.label, color: "#1f2937", fontWeight: "700" }
            : undefined,
          title: m.title,
        }),
    );
  }, [markers, ready]);

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-muted ${className}`}>
      <div ref={containerRef} className="absolute inset-0" />
      {onPinSelect && ready && <button type="button" onClick={() => { const c = mapRef.current.getCenter(); pinRef.current?.({ lat: c.lat(), lng: c.lng() }); }} className="absolute top-3 left-3 rounded-lg bg-card text-foreground border border-border px-3 py-2 shadow-sm">Use map centre as pin</button>}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-sm text-destructive text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default GoogleMap;
