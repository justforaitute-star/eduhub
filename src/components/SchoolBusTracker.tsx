import React, { useState, useEffect, useRef, useMemo } from "react";
import { useApp } from "../AppContext";
import { auth, authFetch } from "../firebase";
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
} from "@vis.gl/react-google-maps";
import {
  Bus,
  MapPin,
  Clock,
  Navigation,
  Phone,
  Shield,
  AlertTriangle,
  Play,
  Pause,
  Plus,
  Trash2,
  Bell,
  BellOff,
  CheckCircle2,
  Users,
  Search,
  Send,
  UserCheck,
  Gauge,
  Compass,
  Route as RouteIcon,
  AlertOctagon,
  ExternalLink,
  Crosshair,
  ShieldAlert,
  Check,
  X,
} from "lucide-react";
import { BusRoute, BusStop, BusVehicle, RoadBlockReport, StudentBusAssignment } from "../types";

interface SchoolBusTrackerProps {
  mapsQuotaExceeded?: boolean;
  onNavigate?: (view: string) => void;
  defaultShowDriverConsole?: boolean;
  initialRouteId?: string;
  initialBusId?: string;
  embeddedMode?: boolean;
}

interface LatLngPoint {
  lat: number;
  lng: number;
}

const DEFAULT_CAMPUS_CENTER: LatLngPoint = { lat: 37.4377, lng: -122.1558 };

function computeDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const c =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c));
}

function computeBearing(from: LatLngPoint, to: LatLngPoint): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);
  const dLng = toRad(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function buildGoogleMapsReportUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

function computeDetourWaypoint(
  block: LatLngPoint,
  prevStop: LatLngPoint,
  nextStop: LatLngPoint
): LatLngPoint {
  const dx = nextStop.lng - prevStop.lng;
  const dy = nextStop.lat - prevStop.lat;
  const len = Math.hypot(dx, dy) || 0.001;
  // Offset ~480m perpendicular to the segment so Google Routes API routes around the blocked block
  const offsetDeg = 0.0044;
  return {
    lat: block.lat + (-dx / len) * offsetDeg,
    lng: block.lng + (dy / len) * offsetDeg,
  };
}

interface RouteRendererProps {
  route: BusRoute | undefined;
  activeRoadBlocks?: RoadBlockReport[];
  avoidRoadBlocks?: boolean;
  onPathComputed: (routeId: string, path: LatLngPoint[]) => void;
}

const RouteRenderer: React.FC<RouteRendererProps> = ({
  route,
  activeRoadBlocks = [],
  avoidRoadBlocks = true,
  onPathComputed,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const inFlightRef = useRef(false);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onPathComputedRef = useRef(onPathComputed);
  onPathComputedRef.current = onPathComputed;

  const sortedStops = useMemo(() => {
    if (!route || !route.stops.length) return [];
    return [...route.stops].sort((a, b) => a.order - b.order);
  }, [route]);

  const blockingHazards = useMemo(() => {
    if (!route || !avoidRoadBlocks || sortedStops.length < 2) return [];
    return activeRoadBlocks.filter(
      (rb) =>
        rb.status === "Active" &&
        (rb.routeId === route.id ||
          sortedStops.some(
            (st) => computeDistanceMeters({ lat: rb.lat, lng: rb.lng }, st) < 750
          )) &&
        (rb.severity === "Critical (Blocked)" || rb.severity === "Moderate (Lane Closed)")
    );
  }, [route, avoidRoadBlocks, activeRoadBlocks, sortedStops]);

  const routeKey = useMemo(() => {
    if (!route || sortedStops.length < 2) return "";
    const coordStr = sortedStops
      .map((s) => `${s.lat.toFixed(5)},${s.lng.toFixed(5)}`)
      .join("|");
    const blockStr = blockingHazards
      .map((b) => `${b.id}:${b.lat.toFixed(4)},${b.lng.toFixed(4)}`)
      .sort()
      .join("|");
    return `${route.id}::${route.color}::${avoidRoadBlocks ? "detour" : "direct"}::${blockStr}::${coordStr}`;
  }, [route, sortedStops, blockingHazards, avoidRoadBlocks]);

  useEffect(() => {
    if (!map || !routesLib || !route || sortedStops.length < 2 || !routeKey) {
      return;
    }

    if (inFlightRef.current || lastFetchedKeyRef.current === routeKey) {
      return;
    }

    let cancelled = false;
    inFlightRef.current = true;

    const origin = { lat: sortedStops[0].lat, lng: sortedStops[0].lng };
    const destination = {
      lat: sortedStops[sortedStops.length - 1].lat,
      lng: sortedStops[sortedStops.length - 1].lng,
    };

    const intermediatePoints: LatLngPoint[] = [];
    for (let i = 0; i < sortedStops.length - 1; i++) {
      const segStart = sortedStops[i];
      const segEnd = sortedStops[i + 1];
      if (i > 0) {
        intermediatePoints.push({ lat: segStart.lat, lng: segStart.lng });
      }
      if (avoidRoadBlocks && blockingHazards.length > 0) {
        const midLat = (segStart.lat + segEnd.lat) / 2;
        const midLng = (segStart.lng + segEnd.lng) / 2;
        const segSpan = computeDistanceMeters(segStart, segEnd);
        for (const hazard of blockingHazards) {
          const distToMid = computeDistanceMeters(
            { lat: hazard.lat, lng: hazard.lng },
            { lat: midLat, lng: midLng }
          );
          if (distToMid < Math.max(550, segSpan * 0.65)) {
            intermediatePoints.push(
              computeDetourWaypoint(
                { lat: hazard.lat, lng: hazard.lng },
                segStart,
                segEnd
              )
            );
          }
        }
      }
    }

    const intermediates = intermediatePoints.slice(0, 23).map((pt) => ({
      location: { lat: pt.lat, lng: pt.lng },
    }));

    const isDetourActive = avoidRoadBlocks && blockingHazards.length > 0;

    const clearExistingPolylines = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };

    const RouteClass = (routesLib as any).Route;
    if (!RouteClass?.computeRoutes) {
      lastFetchedKeyRef.current = routeKey;
      inFlightRef.current = false;
      return;
    }

    RouteClass.computeRoutes({
      origin,
      destination,
      intermediates,
      travelMode: "DRIVING",
      fields: ["path", "distanceMeters", "durationMillis", "viewport"],
    })
      .then((res: any) => {
        lastFetchedKeyRef.current = routeKey;
        inFlightRef.current = false;
        if (cancelled) return;

        clearExistingPolylines();
        const computedRoute = res?.routes?.[0];
        if (!computedRoute) return;

        if (computedRoute.createPolylines) {
          const newPolylines: google.maps.Polyline[] = computedRoute.createPolylines({
            polylineOptions: {
              strokeColor: isDetourActive ? "#d97706" : route.color || "#4f46e5",
              strokeOpacity: 0.88,
              strokeWeight: isDetourActive ? 6 : 5,
            },
          });
          newPolylines.forEach((poly) => poly.setMap(map));
          polylinesRef.current = newPolylines;
        }

        if (computedRoute.viewport && map) {
          map.fitBounds(computedRoute.viewport, 48);
        }

        if (Array.isArray(computedRoute.path) && computedRoute.path.length > 1) {
          const pts: LatLngPoint[] = computedRoute.path.map((pt: any) => ({
            lat: typeof pt.lat === "function" ? pt.lat() : Number(pt.lat),
            lng: typeof pt.lng === "function" ? pt.lng() : Number(pt.lng),
          }));
          onPathComputedRef.current(route.id, pts);
        }
      })
      .catch(() => {
        // Latch on failure so 429 / OVER_QUERY_LIMIT never retries automatically
        lastFetchedKeyRef.current = routeKey;
        inFlightRef.current = false;
      });

    return () => {
      cancelled = true;
      clearExistingPolylines();
    };
  }, [map, routesLib, route, sortedStops, routeKey, avoidRoadBlocks, blockingHazards]);

  return null;
};

interface StopMarkerProps {
  stop: BusStop;
  routeColor: string;
  isHighlighted: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const StopMarker: React.FC<StopMarkerProps> = ({
  stop,
  routeColor,
  isHighlighted,
  isSelected,
  onSelect,
  onClose,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: stop.lat, lng: stop.lng }}
        onClick={onSelect}
        title={`${stop.order}. ${stop.name}`}
      >
        <Pin
          background={isHighlighted ? "#f59e0b" : routeColor}
          borderColor="#ffffff"
          glyphColor="#ffffff"
          glyph={String(stop.order)}
          scale={isHighlighted ? 1.18 : 0.96}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-1.5 min-w-[180px] text-slate-900 font-sans">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
              Stop #{stop.order} · {stop.scheduledTime}
            </div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">{stop.name}</div>
            <div className="text-xs text-slate-600 mt-0.5">{stop.address}</div>
            {isHighlighted && (
              <div className="mt-1.5 text-[11px] font-bold text-amber-700">
                Assigned Pickup / Drop-off Stop
              </div>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface VehicleMarkerProps {
  vehicle: BusVehicle;
  routeColor: string;
  nextStopName: string;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const VehicleMarker: React.FC<VehicleMarkerProps> = ({
  vehicle,
  routeColor,
  nextStopName,
  isSelected,
  onSelect,
  onClose,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: vehicle.lat, lng: vehicle.lng }}
        onClick={onSelect}
        zIndex={50}
        title={`${vehicle.busNumber} · ${vehicle.status}`}
      >
        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-white font-mono text-[11px] font-bold shadow-lg border-2 border-white cursor-pointer transition-transform hover:scale-105"
          style={{ backgroundColor: vehicle.status === "Delayed" ? "#dc2626" : routeColor }}
        >
          <Bus className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">{vehicle.busNumber}</span>
          <Navigation
            className="h-3 w-3 shrink-0 opacity-90"
            style={{ transform: `rotate(${vehicle.heading}deg)` }}
          />
        </div>
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-2 min-w-[210px] text-slate-900 font-sans space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-extrabold text-indigo-700">
                {vehicle.busNumber}
              </span>
              <span className="text-[11px] font-bold text-slate-600">
                {vehicle.status}
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-800">
              Driver: {vehicle.driverName}
            </div>
            <div className="text-[11px] text-slate-600 font-mono tabular-nums">
              Next: {nextStopName} · ETA {vehicle.etaMinutes} min
            </div>
            <div className="text-[11px] text-slate-500 font-mono tabular-nums">
              Speed {vehicle.speedMph} mph · Load {vehicle.onboardCount}/{vehicle.capacity}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface RoadBlockMarkerProps {
  report: RoadBlockReport;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
  onResolve: (reportId: string) => void;
}

const RoadBlockMarker: React.FC<RoadBlockMarkerProps> = ({
  report,
  isSelected,
  onSelect,
  onClose,
  onResolve,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const pinColor =
    report.severity === "Critical (Blocked)"
      ? "#dc2626"
      : report.severity === "Moderate (Lane Closed)"
      ? "#ea580c"
      : "#d97706";

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: report.lat, lng: report.lng }}
        onClick={onSelect}
        zIndex={45}
        title={`Roadblock: ${report.title}`}
      >
        <Pin
          background={pinColor}
          borderColor="#ffffff"
          glyphColor="#ffffff"
          glyph="!"
          scale={1.12}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose}>
          <div className="p-2 max-w-[260px] text-slate-900 font-sans space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider font-extrabold text-rose-700">
                {report.category} · {report.severity}
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900 leading-snug">{report.title}</div>
            <div className="text-xs text-slate-600 font-medium">{report.locationLabel}</div>
            {report.description && (
              <p className="text-xs text-slate-700 leading-relaxed">{report.description}</p>
            )}
            <div className="text-[11px] font-mono text-slate-500">
              Reported by {report.busNumber} ({report.driverName})
            </div>
            <div className="pt-1 flex flex-col gap-1.5">
              <a
                href={buildGoogleMapsReportUrl(report.lat, report.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-700"
              >
                Open in Google Maps to Report Closure
                <ExternalLink className="h-3 w-3" />
              </a>
              <button
                type="button"
                onClick={() => onResolve(report.id)}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold hover:bg-emerald-100 cursor-pointer"
              >
                <Check className="h-3 w-3" /> Mark Road Cleared
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface PlacesStopSearchProps {
  onSelectPlace: (place: { name: string; address: string; lat: number; lng: number }) => void;
}

const PlacesStopSearch: React.FC<PlacesStopSearchProps> = ({ onSelectPlace }) => {
  const placesLib = useMapsLibrary("places");
  const [queryText, setQueryText] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const sessionTokenRef = useRef<any>(null);

  useEffect(() => {
    if (!placesLib || !queryText.trim() || queryText.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const placesAny = placesLib as any;
        if (!sessionTokenRef.current && placesAny.AutocompleteSessionToken) {
          sessionTokenRef.current = new placesAny.AutocompleteSessionToken();
        }
        if (!placesAny.AutocompleteSuggestion?.fetchAutocompleteSuggestions) {
          setIsSearching(false);
          return;
        }
        const res = await placesAny.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: queryText.trim(),
          sessionToken: sessionTokenRef.current || undefined,
          locationBias: {
            center: DEFAULT_CAMPUS_CENTER,
            radius: 15000,
          },
        });
        setSuggestions(res?.suggestions || []);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [placesLib, queryText]);

  const handleChooseSuggestion = async (suggestion: any) => {
    try {
      const place = suggestion?.placePrediction?.toPlace?.();
      if (!place) return;
      await place.fetchFields({
        fields: ["displayName", "formattedAddress", "location"],
      });
      if (place.location) {
        onSelectPlace({
          name: place.displayName || queryText.trim(),
          address: place.formattedAddress || "",
          lat: place.location.lat(),
          lng: place.location.lng(),
        });
        setQueryText("");
        setSuggestions([]);
        sessionTokenRef.current = null;
      }
    } catch {
      // Fail gracefully without crashing form
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search street or landmark via Google Places..."
          className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
        />
      </div>
      {isSearching && (
        <p className="text-[11px] text-slate-400 mt-1 font-mono">Searching verified locations...</p>
      )}
      {suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg z-30 max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {suggestions.slice(0, 5).map((item, idx) => {
            const label =
              item?.placePrediction?.text?.text ||
              item?.placePrediction?.mainText?.text ||
              "Selected location";
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleChooseSuggestion(item)}
                className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SchoolBusTracker: React.FC<SchoolBusTrackerProps> = ({
  mapsQuotaExceeded = false,
  onNavigate,
  defaultShowDriverConsole = false,
  initialRouteId,
  initialBusId,
  embeddedMode = false,
}) => {
  const {
    currentUser,
    users,
    busRoutes,
    busVehicles,
    studentBusAssignments,
    roadBlockReports,
    updateBusVehicle,
    addBusStopToRoute,
    removeBusStopFromRoute,
    updateStudentBoardingStatus,
    toggleStudentBusAlert,
    assignStudentToBus,
    reportRoadBlock,
    resolveRoadBlock,
    addAnnouncement,
    triggerPushSimulation,
    triggerMessengerRedirect,
  } = useApp();

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

  // Determine role-relevant student assignment
  const myAssignment: StudentBusAssignment | undefined = useMemo(() => {
    if (!currentUser) return studentBusAssignments[0];
    if (currentUser.role === "student") {
      return (
        studentBusAssignments.find((a) => a.studentId === currentUser.id) ||
        studentBusAssignments[0]
      );
    }
    if (currentUser.role === "parent") {
      const childEmail = currentUser.parentInfo?.childEmail;
      const childName = currentUser.parentInfo?.childName;
      const childUser = users.find((u) => u.email === childEmail || u.name === childName);
      return (
        studentBusAssignments.find(
          (a) =>
            a.parentEmail === currentUser.email ||
            (childUser && a.studentId === childUser.id) ||
            (childName && a.studentName === childName)
        ) || studentBusAssignments[0]
      );
    }
    return undefined;
  }, [currentUser, studentBusAssignments, users]);

  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    () => initialRouteId || myAssignment?.routeId || currentUser?.driverInfo?.routeId || busRoutes[0]?.id || "route-north"
  );
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedRoadBlockId, setSelectedRoadBlockId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [avoidRoadBlocks, setAvoidRoadBlocks] = useState<boolean>(true);

  // Driver Roadblock Reporter Console state
  const [showDriverConsole, setShowDriverConsole] = useState<boolean>(defaultShowDriverConsole);
  const [isPickingRoadBlock, setIsPickingRoadBlock] = useState<boolean>(false);
  const [rbBusId, setRbBusId] = useState<string>(
    () => initialBusId || currentUser?.driverInfo?.busId || busVehicles[0]?.id || "bus-104"
  );
  const [rbDriverName, setRbDriverName] = useState<string>(
    () =>
      (currentUser?.role === "driver" ? currentUser.name : undefined) ||
      busVehicles[0]?.driverName ||
      "Marcus Vance"
  );
  const [rbTitle, setRbTitle] = useState<string>("");
  const [rbCategory, setRbCategory] = useState<RoadBlockReport["category"]>("Road Closure");
  const [rbSeverity, setRbSeverity] =
    useState<RoadBlockReport["severity"]>("Critical (Blocked)");
  const [rbLocationLabel, setRbLocationLabel] = useState<string>("");
  const [rbLat, setRbLat] = useState<string>(
    () => (busVehicles[0]?.lat ?? DEFAULT_CAMPUS_CENTER.lat).toFixed(5)
  );
  const [rbLng, setRbLng] = useState<string>(
    () => (busVehicles[0]?.lng ?? DEFAULT_CAMPUS_CENTER.lng).toFixed(5)
  );
  const [rbDescription, setRbDescription] = useState<string>("");
  const [rbBroadcastNotice, setRbBroadcastNotice] = useState<boolean>(true);
  const [lastSubmittedReport, setLastSubmittedReport] = useState<RoadBlockReport | null>(null);

  // Admin stop creation state
  const [newStopName, setNewStopName] = useState("");
  const [newStopAddress, setNewStopAddress] = useState("");
  const [newStopTime, setNewStopTime] = useState("07:52 AM");
  const [newStopLat, setNewStopLat] = useState("37.4415");
  const [newStopLng, setNewStopLng] = useState("-122.1520");
  const [delayNoticeText, setDelayNoticeText] = useState("");

  // Admin assign student state
  const [assignStudentId, setAssignStudentId] = useState("student1");
  const [assignStopId, setAssignStopId] = useState("");

  // Route road path cache stored as Record<string, LatLngPoint[]> (avoids shadowing JS Map)
  const routePathsRef = useRef<Record<string, LatLngPoint[]>>({});
  const simProgressRef = useRef<Record<string, number>>({});

  useEffect(() => {
    setShowDriverConsole(defaultShowDriverConsole);
  }, [defaultShowDriverConsole]);

  useEffect(() => {
    if (initialRouteId) {
      setSelectedRouteId(initialRouteId);
    }
  }, [initialRouteId]);

  useEffect(() => {
    if (initialBusId) {
      setRbBusId(initialBusId);
      const bus = busVehicles.find((b) => b.id === initialBusId);
      if (bus) {
        setRbDriverName(bus.driverName);
        setRbLat(bus.lat.toFixed(5));
        setRbLng(bus.lng.toFixed(5));
      }
    }
  }, [initialBusId]);

  useEffect(() => {
    if (
      (currentUser?.role === "student" || currentUser?.role === "parent") &&
      myAssignment?.routeId
    ) {
      setSelectedRouteId(myAssignment.routeId);
    }
  }, [currentUser?.role, myAssignment?.routeId]);

  useEffect(() => {
    const onRealtime = (e: Event) => {
      const custom = e as CustomEvent<{ type?: string; payload?: any }>;
      const evt = custom?.detail;
      if (!evt?.type) return;
      if (evt.type === "BUS_LOCATION_UPDATED" && evt.payload) {
        const { lat, lng, speedMph } = evt.payload;
        if (typeof lat === "number" && typeof lng === "number") {
          const targetBus = busVehicles.find((b) => b.id === evt.payload.busId) || busVehicles[0];
          if (targetBus) {
            updateBusVehicle(
              targetBus.id,
              { lat, lng, speedMph: Number(speedMph ?? 18), status: "En Route" },
              false
            );
          }
        }
      }
    };
    window.addEventListener("eduhub-realtime", onRealtime);
    return () => window.removeEventListener("eduhub-realtime", onRealtime);
  }, [busVehicles, updateBusVehicle]);

  const activeRoute = useMemo(
    () => busRoutes.find((r) => r.id === selectedRouteId) || busRoutes[0],
    [busRoutes, selectedRouteId]
  );

  const activeVehicle = useMemo(
    () => busVehicles.find((v) => v.routeId === activeRoute?.id) || busVehicles[0],
    [busVehicles, activeRoute]
  );

  const sortedStops = useMemo(() => {
    if (!activeRoute) return [];
    return [...activeRoute.stops].sort((a, b) => a.order - b.order);
  }, [activeRoute]);

  useEffect(() => {
    if (sortedStops.length > 0 && !sortedStops.some((s) => s.id === assignStopId)) {
      setAssignStopId(sortedStops[0].id);
    }
  }, [sortedStops, assignStopId]);

  const handlePathComputed = (routeId: string, pts: LatLngPoint[]) => {
    if (pts.length > 1) {
      routePathsRef.current[routeId] = pts;
    }
  };

  // Smooth local-only GPS telemetry simulation (does NOT spam Firestore on each tick)
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      busVehicles.forEach((bus) => {
        if (bus.status === "Parked") return;
        const route = busRoutes.find((r) => r.id === bus.routeId);
        if (!route || route.stops.length < 2) return;

        const orderedStops = [...route.stops].sort((a, b) => a.order - b.order);
        const pathPts =
          routePathsRef.current[route.id] && routePathsRef.current[route.id].length > 2
            ? routePathsRef.current[route.id]
            : orderedStops.map((s) => ({ lat: s.lat, lng: s.lng }));

        const currentIdx = simProgressRef.current[bus.id] ?? 0;
        const nextIdx = (currentIdx + 1) % pathPts.length;
        simProgressRef.current[bus.id] = nextIdx;

        const currPt = pathPts[currentIdx];
        const nextPt = pathPts[nextIdx];
        const heading = computeBearing(currPt, nextPt);

        // Compute nearest upcoming stop & ETA
        let closestStop = orderedStops[orderedStops.length - 1];
        let minDist = Infinity;
        for (const stop of orderedStops) {
          const d = computeDistanceMeters(nextPt, { lat: stop.lat, lng: stop.lng });
          if (d < minDist) {
            minDist = d;
            closestStop = stop;
          }
        }

        const etaMinutes = Math.max(1, Math.round(minDist / 420));
        const speedMph = bus.status === "Delayed" ? 12 : minDist < 120 ? 8 : 26;
        const newStatus: BusVehicle["status"] =
          bus.status === "Delayed"
            ? "Delayed"
            : minDist < 110
            ? closestStop.name.toLowerCase().includes("campus")
              ? "At Campus Gate"
              : "Approaching Stop"
            : "En Route";

        updateBusVehicle(
          bus.id,
          {
            lat: nextPt.lat,
            lng: nextPt.lng,
            heading: Math.round(heading),
            speedMph,
            status: newStatus,
            nextStopId: closestStop.id,
            etaMinutes,
          },
          false
        );
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isSimulating, busVehicles, busRoutes]);

  const handleToggleSimulation = () => {
    const nextState = !isSimulating;
    setIsSimulating(nextState);
    if (!nextState && activeVehicle) {
      // Persist checkpoint when pausing simulation
      updateBusVehicle(activeVehicle.id, {
        lat: activeVehicle.lat,
        lng: activeVehicle.lng,
        status: activeVehicle.status,
        etaMinutes: activeVehicle.etaMinutes,
      });
    }
    triggerPushSimulation(
      nextState ? "Live GPS Simulation Active" : "Simulation Paused",
      nextState
        ? "Fleet vehicles are advancing along computed Google Maps road corridors."
        : "Current vehicle coordinates synced as checkpoint."
    );
  };

  const handleAddStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoute || !newStopName.trim()) return;
    const lat = parseFloat(newStopLat);
    const lng = parseFloat(newStopLng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      triggerPushSimulation("Invalid Coordinates", "Enter valid latitude and longitude numbers.");
      return;
    }

    addBusStopToRoute(activeRoute.id, {
      name: newStopName.trim(),
      address: newStopAddress.trim() || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      lat,
      lng,
      scheduledTime: newStopTime.trim() || "07:55 AM",
    });

    setNewStopName("");
    setNewStopAddress("");
    triggerPushSimulation("Stop Added", `Added ${newStopName.trim()} to ${activeRoute.code}.`);
  };

  const handleBroadcastBusAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVehicle || !delayNoticeText.trim()) return;
    updateBusVehicle(activeVehicle.id, {
      status: "Delayed",
      delayReason: delayNoticeText.trim(),
      etaMinutes: activeVehicle.etaMinutes + 7,
    });
    addAnnouncement({
      title: `School Transit Notice: ${activeVehicle.busNumber} (${activeRoute?.code || "Route"})`,
      content: delayNoticeText.trim(),
      isPinned: true,
      isScheduled: false,
    });
    triggerPushSimulation(
      `Transit Alert · ${activeVehicle.busNumber}`,
      delayNoticeText.trim()
    );
    setDelayNoticeText("");
  };

  const activeRoadBlocks = useMemo(
    () => roadBlockReports.filter((r) => r.status === "Active"),
    [roadBlockReports]
  );

  const routeActiveRoadBlocks = useMemo(
    () => activeRoadBlocks.filter((r) => !activeRoute || r.routeId === activeRoute.id),
    [activeRoadBlocks, activeRoute]
  );

  const handleSelectDriverBus = (busId: string) => {
    setRbBusId(busId);
    const matched = busVehicles.find((b) => b.id === busId);
    if (matched) {
      setRbDriverName(matched.driverName);
      setRbLat(matched.lat.toFixed(5));
      setRbLng(matched.lng.toFixed(5));
      setSelectedRouteId(matched.routeId);
    }
  };

  const handleUseBusGps = () => {
    const matched = busVehicles.find((b) => b.id === rbBusId) || activeVehicle;
    if (!matched) return;
    setRbLat(matched.lat.toFixed(5));
    setRbLng(matched.lng.toFixed(5));
    if (!rbLocationLabel.trim()) {
      const route = busRoutes.find((r) => r.id === matched.routeId);
      const nextStop = route?.stops.find((s) => s.id === matched.nextStopId);
      setRbLocationLabel(
        nextStop ? `Near ${nextStop.name} (${nextStop.address})` : `${matched.busNumber} GPS Position`
      );
    }
    triggerPushSimulation(
      "GPS Coordinates Captured",
      `Locked roadblock pin to ${matched.busNumber}'s current telemetry.`
    );
  };

  const handleMapClick = (ev: any) => {
    if (!isPickingRoadBlock) return;
    const latLng = ev?.detail?.latLng;
    if (!latLng) return;
    const latNum = typeof latLng.lat === "function" ? latLng.lat() : Number(latLng.lat);
    const lngNum = typeof latLng.lng === "function" ? latLng.lng() : Number(latLng.lng);
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) return;

    setRbLat(latNum.toFixed(5));
    setRbLng(lngNum.toFixed(5));
    if (!rbLocationLabel.trim()) {
      setRbLocationLabel(`Pinned Map Location (${latNum.toFixed(4)}, ${lngNum.toFixed(4)})`);
    }
    setIsPickingRoadBlock(false);
    triggerPushSimulation(
      "Roadblock Pin Placed on Map",
      `Coordinates captured at ${latNum.toFixed(4)}, ${lngNum.toFixed(4)}.`
    );
  };

  const handleSubmitRoadBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBus = busVehicles.find((b) => b.id === rbBusId) || activeVehicle;
    if (!targetBus || !rbTitle.trim()) return;

    const lat = parseFloat(rbLat);
    const lng = parseFloat(rbLng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      triggerPushSimulation("Invalid Coordinates", "Pick a pin on the map or enter valid coordinates.");
      return;
    }

    const created = reportRoadBlock({
      busId: targetBus.id,
      busNumber: targetBus.busNumber,
      routeId: targetBus.routeId,
      driverName: rbDriverName.trim() || targetBus.driverName,
      title: rbTitle.trim(),
      category: rbCategory,
      severity: rbSeverity,
      description: rbDescription.trim(),
      locationLabel: rbLocationLabel.trim() || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      lat,
      lng,
    });

    setLastSubmittedReport(created);
    setSelectedRoadBlockId(created.id);
    setSelectedRouteId(created.routeId);
    setIsPickingRoadBlock(false);

    if (auth.currentUser) {
      void authFetch("/api/ecosystem/transport/roadblocks", {
        method: "POST",
        body: JSON.stringify({
          title: created.title,
          category: created.category,
          severity: created.severity,
          description: created.description,
          locationLabel: created.locationLabel,
          lat: created.lat,
          lng: created.lng,
        }),
      }).catch(() => {});
    }

    if (rbBroadcastNotice) {
      addAnnouncement({
        title: `Driver Roadblock Alert: ${created.busNumber} — ${created.title}`,
        content: `${created.category} (${created.severity}) reported by driver ${created.driverName} at ${created.locationLabel}. ${created.description}`,
        isPinned: true,
        isScheduled: false,
      });
    }

    triggerPushSimulation(
      `Roadblock Pinned · ${created.busNumber}`,
      `${created.title} (${created.severity}) added to live fleet map.`
    );

    setRbTitle("");
    setRbDescription("");
  };

  const myAssignedStop = useMemo(() => {
    if (!myAssignment) return undefined;
    const r = busRoutes.find((rt) => rt.id === myAssignment.routeId);
    return r?.stops.find((st) => st.id === myAssignment.stopId);
  }, [myAssignment, busRoutes]);

  const myAssignedVehicle = useMemo(() => {
    if (!myAssignment) return undefined;
    return busVehicles.find((v) => v.id === myAssignment.busId);
  }, [myAssignment, busVehicles]);

  const studentsList = users.filter((u) => u.role === "student");

  const getStatusBadgeClasses = (status: BusVehicle["status"]) => {
    switch (status) {
      case "En Route":
        return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60";
      case "Approaching Stop":
        return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60";
      case "Delayed":
        return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60";
      case "At Campus Gate":
        return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    }
  };

  return (
    <div className="space-y-6 text-left font-sans" id="school-bus-tracker">
      {/* Header Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {embeddedMode ? (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <Bus className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <span className="font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                Interactive Fleet Map & Roadblock Console
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
              Inspect live shuttle coordinates, switch corridors, simulate GPS movement, or drop roadblock pins directly onto Google Maps.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <Bus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <span className="font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Campus Transit Live
              </span>
              <span>·</span>
              <span className="capitalize">{currentUser?.role || "student"} partition</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              School Bus Fleet & Route Tracker
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
              {currentUser?.role === "parent"
                ? "Follow your child's assigned shuttle in real time, monitor pickup stop ETAs, and manage daily boarding alerts."
                : currentUser?.role === "student"
                ? "Check your digital bus pass, scheduled stop arrival countdown, and live vehicle location."
                : currentUser?.role === "teacher"
                ? "Monitor campus gate arrival times and update afternoon dismissal boarding checklists."
                : currentUser?.role === "driver"
                ? "View assigned transit stops on Google Maps, track live bus coordinates, and report roadblocks or detours."
                : "Command live fleet routes, add verified transit stops, and broadcast delay notifications."}
            </p>
          </div>
        )}

        {/* Fleet Selector & Simulation Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            {busRoutes.map((route) => {
              const isActive = activeRoute?.id === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => {
                    setSelectedRouteId(route.id);
                    setSelectedStopId(null);
                    setSelectedBusId(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {route.code}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const nextOpen = !showDriverConsole;
              setShowDriverConsole(nextOpen);
              if (nextOpen && activeVehicle) {
                setRbBusId(activeVehicle.id);
                setRbDriverName(activeVehicle.driverName);
                setRbLat(activeVehicle.lat.toFixed(5));
                setRbLng(activeVehicle.lng.toFixed(5));
              }
              if (!nextOpen) {
                setIsPickingRoadBlock(false);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
              showDriverConsole
                ? "bg-amber-600 text-white border-amber-600 hover:bg-amber-700"
                : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/40"
            }`}
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            {showDriverConsole ? "Hide Driver Console" : "Driver: Report Roadblock"}
          </button>

          {(currentUser?.role === "admin" || currentUser?.role === "driver") && (
            <button
              type="button"
              onClick={handleToggleSimulation}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isSimulating
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white"
              }`}
            >
              {isSimulating ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause Live GPS
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Simulate Live GPS
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Driver Roadblock Reporter Console */}
      {showDriverConsole && (
        <div className="bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-800/70 rounded-2xl p-5 md:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400">
                <ShieldAlert className="h-4 w-4" /> Bus Driver Roadblock Dispatch
              </div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Pin Road Closures & Hazards to Live Google Map
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pins sync immediately to fleet telemetry, trigger route detours, and provide a 1-click Google Maps pin link to report the public closure inside Google Maps.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPickingRoadBlock((v) => !v)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  isPickingRoadBlock
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" />
                {isPickingRoadBlock ? "Click Anywhere on Map..." : "Pick Location on Map"}
              </button>
              <button
                type="button"
                onClick={handleUseBusGps}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="h-3.5 w-3.5" /> Use Bus GPS
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDriverConsole(false);
                  setIsPickingRoadBlock(false);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                title="Close Driver Console"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmitRoadBlock} className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
            <div className="md:col-span-3 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Bus Unit
              </label>
              <select
                value={rbBusId}
                onChange={(e) => handleSelectDriverBus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                {busVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.busNumber} ({v.driverName})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Driver Name
              </label>
              <input
                type="text"
                required
                value={rbDriverName}
                onChange={(e) => setRbDriverName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Hazard Category
              </label>
              <select
                value={rbCategory}
                onChange={(e) => setRbCategory(e.target.value as RoadBlockReport["category"])}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                <option value="Road Closure">Road Closure</option>
                <option value="Construction">Construction</option>
                <option value="Accident">Accident</option>
                <option value="Flooding / Weather">Flooding / Weather</option>
                <option value="Police Activity">Police Activity</option>
              </select>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Severity Impact
              </label>
              <select
                value={rbSeverity}
                onChange={(e) => setRbSeverity(e.target.value as RoadBlockReport["severity"])}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                <option value="Critical (Blocked)">Critical (Blocked)</option>
                <option value="Moderate (Lane Closed)">Moderate (Lane Closed)</option>
                <option value="Minor Delay">Minor Delay</option>
              </select>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Roadblock Headline
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Fallen Tree Blocking Embarcadero Rd"
                value={rbTitle}
                onChange={(e) => setRbTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Street / Intersection Label
              </label>
              <input
                type="text"
                placeholder="e.g., El Camino Real & Embarcadero Rd"
                value={rbLocationLabel}
                onChange={(e) => setRbLocationLabel(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Latitude
              </label>
              <input
                type="text"
                required
                value={rbLat}
                onChange={(e) => setRbLat(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Longitude
              </label>
              <input
                type="text"
                required
                value={rbLng}
                onChange={(e) => setRbLng(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-8 space-y-1.5">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Detour Notes & Driver Observations
              </label>
              <input
                type="text"
                placeholder="Describe detour street, lane closure, or expected delay..."
                value={rbDescription}
                onChange={(e) => setRbDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-4 flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rbBroadcastNotice}
                  onChange={(e) => setRbBroadcastNotice(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600"
                />
                <span>Also broadcast campus transit announcement</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <AlertOctagon className="h-4 w-4" /> Report Roadblock on Map
              </button>
            </div>
          </form>

          {lastSubmittedReport && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-amber-900 dark:text-amber-200">
                  Pinned "{lastSubmittedReport.title}" for {lastSubmittedReport.busNumber}
                </div>
                <p className="text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                  Third-party apps cannot publish directly to Google Maps&apos; global road database. Submit this exact location inside Google Maps to update public navigation:
                </p>
              </div>
              <a
                href={buildGoogleMapsReportUrl(lastSubmittedReport.lat, lastSubmittedReport.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                Open Pin in Google Maps ↗
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      )}

      {/* Role-Specific Priority Card for Parent / Student */}
      {(currentUser?.role === "parent" || currentUser?.role === "student") &&
        myAssignment &&
        myAssignedVehicle &&
        myAssignedStop && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {currentUser.role === "parent" ? "Child Transit Summary" : "Digital Student Bus Pass"}
                {" · "}
                {currentUser.arkId || myAssignment.studentId}
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {myAssignment.studentName} — {myAssignedVehicle.busNumber}
              </h2>
              <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Stop #{myAssignedStop.order}: {myAssignedStop.name}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">{myAssignedStop.scheduledTime}</span>
              </div>
            </div>

            <div className="lg:col-span-3 flex items-center gap-4 border-y lg:border-y-0 lg:border-x border-slate-100 dark:border-slate-800 py-3 lg:py-0 lg:px-5">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Live ETA
                </span>
                <span className="text-2xl font-black font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                  {myAssignedVehicle.etaMinutes} min
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 block">
                  Boarding Status
                </span>
                <span className="text-xs font-bold text-slate-900 dark:text-white block mt-1">
                  {myAssignment.boardingStatus}
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center justify-start lg:justify-end gap-2">
              {currentUser.role === "parent" ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      updateStudentBoardingStatus(
                        myAssignment.id,
                        myAssignment.boardingStatus === "Absent Today"
                          ? "Waiting at Stop"
                          : "Absent Today"
                      )
                    }
                    className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {myAssignment.boardingStatus === "Absent Today"
                      ? "Mark Riding Today"
                      : "Notify Absent Today"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStudentBusAlert(myAssignment.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                      myAssignment.arrivalAlertEnabled
                        ? "bg-amber-600 text-white hover:bg-amber-700"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {myAssignment.arrivalAlertEnabled ? (
                      <>
                        <Bell className="h-3.5 w-3.5" /> Alerts On
                      </>
                    ) : (
                      <>
                        <BellOff className="h-3.5 w-3.5" /> Alerts Off
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerMessengerRedirect(
                        "admin1",
                        `Transit question regarding ${myAssignment.studentName} on ${myAssignedVehicle.busNumber} (Stop: ${myAssignedStop.name}).`
                      );
                      onNavigate?.("messenger");
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Message Dispatch
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    updateStudentBoardingStatus(
                      myAssignment.id,
                      myAssignment.boardingStatus === "Waiting at Stop"
                        ? "Boarded"
                        : "Waiting at Stop"
                    )
                  }
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  {myAssignment.boardingStatus === "Boarded"
                    ? "Checked In Onboard"
                    : "Check In at Stop"}
                </button>
              )}
            </div>
          </div>
        )}

      {/* Main Split Workspace: Interactive Google Map + Live Route Telemetry Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Live Map Canvas (Explicit height per CF2) */}
        <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: activeRoute?.color || "#4f46e5" }}
              />
              <span className="font-bold text-slate-900 dark:text-white">
                {activeRoute?.code} — {activeRoute?.name}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 dark:text-slate-400 font-mono">
                {activeRoute?.direction}
              </span>
              {routeActiveRoadBlocks.length > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 font-bold text-[11px]">
                  {routeActiveRoadBlocks.length} Roadblock{routeActiveRoadBlocks.length > 1 ? "s" : ""}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
              {activeRoadBlocks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAvoidRoadBlocks((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-md border font-bold cursor-pointer transition-colors ${
                    avoidRoadBlocks
                      ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60"
                      : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                  }`}
                >
                  {avoidRoadBlocks ? "Detour Active" : "Show Original Route"}
                </button>
              )}
              {activeVehicle && (
                <>
                  <span
                    className={`px-2 py-0.5 rounded-md border font-bold ${getStatusBadgeClasses(
                      activeVehicle.status
                    )}`}
                  >
                    {activeVehicle.status}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                    <Gauge className="h-3.5 w-3.5 text-slate-400" /> {activeVehicle.speedMph} mph
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" /> ETA {activeVehicle.etaMinutes}m
                  </span>
                </>
              )}
            </div>
          </div>

          {isPickingRoadBlock && (
            <div className="px-5 py-2 bg-rose-600 text-white text-xs font-bold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Crosshair className="h-3.5 w-3.5" />
                Map Pin Mode Active: Click directly on the blocked road segment in Google Maps below.
              </span>
              <button
                type="button"
                onClick={() => setIsPickingRoadBlock(false)}
                className="underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="relative h-[460px] lg:h-[540px] w-full bg-slate-100 dark:bg-slate-950">
            {!apiKey || mapsQuotaExceeded ? (
              <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <AlertTriangle className="h-10 w-10 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {mapsQuotaExceeded
                    ? "Interactive Map Quota Reached"
                    : "Google Maps API Key Unavailable"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                  Live stop timetables, student boarding statuses, roadblock alerts, and GPS telemetry remain active
                  in the route panel while map rendering is paused.
                </p>
              </div>
            ) : (
              <APIProvider apiKey={apiKey} language="en" region="US">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                  defaultCenter={
                    activeVehicle
                      ? { lat: activeVehicle.lat, lng: activeVehicle.lng }
                      : DEFAULT_CAMPUS_CENTER
                  }
                  defaultZoom={13}
                  gestureHandling="greedy"
                  onClick={handleMapClick}
                  className="w-full h-full"
                >
                  <RouteRenderer
                    route={activeRoute}
                    activeRoadBlocks={activeRoadBlocks}
                    avoidRoadBlocks={avoidRoadBlocks}
                    onPathComputed={handlePathComputed}
                  />

                  {sortedStops.map((stop) => (
                    <StopMarker
                      key={stop.id}
                      stop={stop}
                      routeColor={activeRoute?.color || "#4f46e5"}
                      isHighlighted={myAssignment?.stopId === stop.id}
                      isSelected={selectedStopId === stop.id}
                      onSelect={() => {
                        setSelectedStopId(stop.id);
                        setSelectedBusId(null);
                        setSelectedRoadBlockId(null);
                      }}
                      onClose={() => setSelectedStopId(null)}
                    />
                  ))}

                  {activeRoadBlocks.map((report) => (
                    <RoadBlockMarker
                      key={report.id}
                      report={report}
                      isSelected={selectedRoadBlockId === report.id}
                      onSelect={() => {
                        setSelectedRoadBlockId(report.id);
                        setSelectedStopId(null);
                        setSelectedBusId(null);
                        setSelectedRouteId(report.routeId);
                      }}
                      onClose={() => setSelectedRoadBlockId(null)}
                      onResolve={(id) => {
                        resolveRoadBlock(id);
                        setSelectedRoadBlockId(null);
                        triggerPushSimulation("Roadblock Cleared", "Route status restored on live fleet map.");
                      }}
                    />
                  ))}

                  {showDriverConsole &&
                    !Number.isNaN(parseFloat(rbLat)) &&
                    !Number.isNaN(parseFloat(rbLng)) && (
                      <AdvancedMarker
                        position={{ lat: parseFloat(rbLat), lng: parseFloat(rbLng) }}
                        zIndex={40}
                        title="Draft Roadblock Location"
                      >
                        <Pin
                          background="#be123c"
                          borderColor="#fef08a"
                          glyphColor="#ffffff"
                          glyph="+"
                          scale={1.05}
                        />
                      </AdvancedMarker>
                    )}

                  {busVehicles.map((vehicle) => {
                    const vehicleRoute = busRoutes.find((r) => r.id === vehicle.routeId);
                    const nextStop =
                      vehicleRoute?.stops.find((s) => s.id === vehicle.nextStopId)?.name ||
                      "Campus Gate";
                    return (
                      <VehicleMarker
                        key={vehicle.id}
                        vehicle={vehicle}
                        routeColor={vehicleRoute?.color || "#4f46e5"}
                        nextStopName={nextStop}
                        isSelected={selectedBusId === vehicle.id}
                        onSelect={() => {
                          setSelectedBusId(vehicle.id);
                          setSelectedStopId(null);
                          setSelectedRoadBlockId(null);
                          setSelectedRouteId(vehicle.routeId);
                        }}
                        onClose={() => setSelectedBusId(null)}
                      />
                    );
                  })}
                </GoogleMap>

                {/* Admin & Driver Google Places Search inside APIProvider context */}
                {(currentUser?.role === "admin" || showDriverConsole) && (
                  <div className="absolute bottom-3 left-3 right-3 md:right-auto md:w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-lg">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {showDriverConsole
                        ? "Pin Roadblock via Google Places"
                        : "Locate Stop via Google Places"}
                    </div>
                    <PlacesStopSearch
                      onSelectPlace={(p) => {
                        if (showDriverConsole) {
                          setRbLocationLabel(p.address || p.name);
                          setRbLat(p.lat.toFixed(5));
                          setRbLng(p.lng.toFixed(5));
                        }
                        if (currentUser?.role === "admin") {
                          setNewStopName(p.name);
                          setNewStopAddress(p.address);
                          setNewStopLat(p.lat.toFixed(5));
                          setNewStopLng(p.lng.toFixed(5));
                        }
                      }}
                    />
                  </div>
                )}
              </APIProvider>
            )}
          </div>
        </div>

        {/* Right: Vehicle Telemetry + Stop Timeline */}
        <div className="xl:col-span-4 space-y-5">
          {/* Active Bus Telemetry Card */}
          {activeVehicle && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Vehicle Unit · {activeVehicle.plateNumber}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {activeVehicle.busNumber}
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${getStatusBadgeClasses(
                    activeVehicle.status
                  )}`}
                >
                  {activeVehicle.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 border-y border-slate-100 dark:border-slate-800 py-3 font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">ETA</span>
                  <span className="text-base font-bold text-slate-900 dark:text-white">
                    {activeVehicle.etaMinutes} min
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Speed</span>
                  <span className="text-base font-bold text-slate-900 dark:text-white">
                    {activeVehicle.speedMph} mph
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Onboard</span>
                  <span className="text-base font-bold text-slate-900 dark:text-white">
                    {activeVehicle.onboardCount}/{activeVehicle.capacity}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Driver</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {activeVehicle.driverName}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Attendant</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {activeVehicle.attendantName || "Assigned Staff"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Dispatch Line</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" /> {activeVehicle.driverPhone}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">GPS Coordinates</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 flex items-center gap-1">
                    <Compass className="h-3 w-3" /> {activeVehicle.lat.toFixed(4)},{" "}
                    {activeVehicle.lng.toFixed(4)}
                  </span>
                </div>
              </div>

              {activeVehicle.delayReason && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
                  <strong>Delay Reason:</strong> {activeVehicle.delayReason}
                </div>
              )}
            </div>
          )}

          {/* Ordered Route Stops Timeline */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <RouteIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Route Stops ({sortedStops.length})
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {activeRoute?.code}
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[300px] overflow-y-auto pr-1">
              {sortedStops.map((stop) => {
                const isNext = activeVehicle?.nextStopId === stop.id;
                const isPersonal = myAssignment?.stopId === stop.id;
                return (
                  <div
                    key={stop.id}
                    onClick={() => setSelectedStopId(stop.id)}
                    className={`py-2.5 flex items-start justify-between gap-2 cursor-pointer rounded-lg px-2 transition-colors ${
                      selectedStopId === stop.id
                        ? "bg-indigo-50/70 dark:bg-indigo-950/30"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-md text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: isPersonal
                            ? "#d97706"
                            : activeRoute?.color || "#4f46e5",
                        }}
                      >
                        {stop.order}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {stop.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {stop.address}
                        </p>
                        {(isNext || isPersonal) && (
                          <p className="text-[10px] font-bold mt-0.5 text-indigo-600 dark:text-indigo-400">
                            {isPersonal ? "Assigned Student Stop" : "Next Scheduled Arrival"}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 font-semibold">
                        {stop.scheduledTime}
                      </span>
                      {currentUser?.role === "admin" && sortedStops.length > 2 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (activeRoute) removeBusStopFromRoute(activeRoute.id, stop.id);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove stop"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Roadblocks & Google Maps Closure Links */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-rose-600" />
                Active Roadblocks ({activeRoadBlocks.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowDriverConsole(true)}
                className="text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
              >
                + Report New
              </button>
            </div>

            {activeRoadBlocks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                All school bus corridors are currently clear. Drivers can pin roadblocks directly on the map if traffic closes a street.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                {activeRoadBlocks.map((rb) => (
                  <div
                    key={rb.id}
                    onClick={() => {
                      setSelectedRouteId(rb.routeId);
                      setSelectedRoadBlockId(rb.id);
                    }}
                    className={`p-3 rounded-xl border text-xs space-y-2 cursor-pointer transition-colors ${
                      selectedRoadBlockId === rb.id
                        ? "border-rose-300 bg-rose-50/60 dark:border-rose-800 dark:bg-rose-950/30"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{rb.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rb.busNumber} · {rb.driverName} · {rb.locationLabel}
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold text-[10px] shrink-0">
                        {rb.severity.split(" ")[0]}
                      </span>
                    </div>
                    {rb.description && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {rb.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <a
                        href={buildGoogleMapsReportUrl(rb.lat, rb.lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] hover:bg-indigo-100 dark:hover:bg-indigo-900/50"
                      >
                        Open in Google Maps ↗
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          resolveRoadBlock(rb.id);
                          if (selectedRoadBlockId === rb.id) setSelectedRoadBlockId(null);
                          triggerPushSimulation("Roadblock Cleared", `${rb.title} marked resolved.`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] hover:bg-emerald-100 cursor-pointer"
                      >
                        <Check className="h-3 w-3" /> Mark Cleared
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Role-Specific Bottom Operations Panels */}
      {currentUser?.role === "teacher" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bus className="h-4 w-4 text-emerald-600" /> Campus Gate Shuttle Arrivals
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {busVehicles.map((bus) => {
                const rt = busRoutes.find((r) => r.id === bus.routeId);
                return (
                  <div
                    key={bus.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {bus.busNumber} · {rt?.name}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        Driver: {bus.driverName} · {bus.onboardCount}/{bus.capacity} seats
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <span className="font-bold text-slate-900 dark:text-white block">
                        ETA {bus.etaMinutes}m
                      </span>
                      <span className="text-[10px] text-slate-500">{bus.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-600" /> Student Dismissal Boarding Roster
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {studentBusAssignments.map((item) => {
                const bus = busVehicles.find((v) => v.id === item.busId);
                const rt = busRoutes.find((r) => r.id === item.routeId);
                const st = rt?.stops.find((s) => s.id === item.stopId);
                return (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {item.studentName} ({item.grade} {item.division})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {bus?.busNumber} · Stop: {st?.name || item.stopId}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(["Waiting at Stop", "Boarded", "Dropped Off"] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => updateStudentBoardingStatus(item.id, status)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                            item.boardingStatus === status
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {currentUser?.role === "admin" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Add Stop Form */}
          <form
            onSubmit={handleAddStop}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="h-4 w-4 text-purple-600" /> Add Stop to {activeRoute?.code}
            </h3>
            <div className="space-y-2">
              <input
                type="text"
                required
                placeholder="Stop Name (e.g., Oakwood Plaza)"
                value={newStopName}
                onChange={(e) => setNewStopName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
              <input
                type="text"
                placeholder="Street Address or Intersection"
                value={newStopAddress}
                onChange={(e) => setNewStopAddress(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="07:52 AM"
                  value={newStopTime}
                  onChange={(e) => setNewStopTime(e.target.value)}
                  className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Lat"
                  value={newStopLat}
                  onChange={(e) => setNewStopLat(e.target.value)}
                  className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Lng"
                  value={newStopLng}
                  onChange={(e) => setNewStopLng(e.target.value)}
                  className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Append Stop to Route
            </button>
          </form>

          {/* Fleet Status & Delay Broadcast */}
          <form
            onSubmit={handleBroadcastBusAlert}
            className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
          >
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-purple-600" /> Dispatch Controls ·{" "}
              {activeVehicle?.busNumber}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(
                ["En Route", "Approaching Stop", "Delayed", "At Campus Gate", "Parked"] as const
              ).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    if (!activeVehicle) return;
                    updateBusVehicle(activeVehicle.id, {
                      status,
                      delayReason: status === "Delayed" ? activeVehicle.delayReason : "",
                    });
                    triggerPushSimulation(
                      `${activeVehicle.busNumber} Status Updated`,
                      `Operational status set to ${status}.`
                    );
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer transition-colors ${
                    activeVehicle?.status === status
                      ? "bg-purple-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              placeholder="Broadcast traffic delay or gate change alert to parents & students..."
              value={delayNoticeText}
              onChange={(e) => setDelayNoticeText(e.target.value)}
              className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Broadcast Transit Delay Alert
            </button>
          </form>

          {/* Student Route Assignment */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-purple-600" /> Student Stop Assignments
            </h3>
            <div className="space-y-2">
              <select
                value={assignStudentId}
                onChange={(e) => setAssignStudentId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                {studentsList.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    {stu.name} ({stu.studentInfo?.grade || "Grade 11"})
                  </option>
                ))}
              </select>
              <select
                value={assignStopId}
                onChange={(e) => setAssignStopId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                {sortedStops.map((st) => (
                  <option key={st.id} value={st.id}>
                    Stop #{st.order}: {st.name} ({st.scheduledTime})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const stu = studentsList.find((s) => s.id === assignStudentId);
                  if (!stu || !activeRoute || !activeVehicle || !assignStopId) return;
                  assignStudentToBus({
                    studentId: stu.id,
                    studentName: stu.name,
                    grade: stu.studentInfo?.grade || "Grade 11",
                    division: stu.studentInfo?.division || "A",
                    parentEmail: stu.studentInfo?.parents?.[0]?.email || "parent@eduhub.com",
                    routeId: activeRoute.id,
                    busId: activeVehicle.id,
                    stopId: assignStopId,
                    boardingStatus: "Waiting at Stop",
                    arrivalAlertEnabled: true,
                  });
                  triggerPushSimulation(
                    "Bus Assignment Saved",
                    `${stu.name} assigned to ${activeVehicle.busNumber}.`
                  );
                }}
                className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl cursor-pointer"
              >
                Assign Student to {activeVehicle?.busNumber}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
