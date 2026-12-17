import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useApp } from "../AppContext";
import { auth, authFetch } from "../firebase";
import { SchoolBusTracker } from "./SchoolBusTracker";
import {
  Bus,
  MapPin,
  Users,
  CheckCircle2,
  AlertOctagon,
  Navigation,
  Search,
  Send,
  MessageSquare,
  UserPlus,
  Clock,
  Shield,
  Phone,
  Check,
  Map as MapIcon,
  ClipboardCheck,
  ExternalLink,
  Play,
  Square,
  LocateFixed,
  History,
  RefreshCw,
} from "lucide-react";
import { BusVehicle, StudentBusAssignment } from "../types";

interface DriverDashboardProps {
  onNavigate?: (view: string, targetId?: string) => void;
  mapsQuotaExceeded?: boolean;
  initialTab?: "attendance" | "map" | "roadblocks" | "dispatch";
}

export const DriverDashboard: React.FC<DriverDashboardProps> = ({
  onNavigate,
  mapsQuotaExceeded = false,
  initialTab = "attendance",
}) => {
  const {
    currentUser,
    users,
    busRoutes,
    busVehicles,
    studentBusAssignments,
    roadBlockReports,
    updateBusVehicle,
    updateStudentBoardingStatus,
    assignStudentToBus,
    addAnnouncement,
    triggerPushSimulation,
    triggerMessengerRedirect,
    firebaseUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"attendance" | "map" | "roadblocks" | "dispatch" | "history">(
    initialTab
  );

  // Live Driver Trip & Browser Geolocation Lifecycle
  const [activeTrip, setActiveTrip] = useState<any>(null);
  const [tripHistory, setTripHistory] = useState<any[]>([]);
  const [cloudTransport, setCloudTransport] = useState<any>(null);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "watching" | "denied" | "error">("idle");
  const [gpsError, setGpsError] = useState<string>("");
  const [lastGpsPing, setLastGpsPing] = useState<{ lat: number; lng: number; speedMph: number; at: string } | null>(null);
  const [confirmEndTrip, setConfirmEndTrip] = useState(false);
  const [tripLoading, setTripLoading] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const lastSentAtRef = useRef<number>(0);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const [selectedBusId, setSelectedBusId] = useState<string>(
    () => currentUser?.driverInfo?.busId || busVehicles[0]?.id || "bus-104"
  );

  const activeVehicle = useMemo(
    () => busVehicles.find((b) => b.id === selectedBusId) || busVehicles[0],
    [busVehicles, selectedBusId]
  );

  const activeRoute = useMemo(
    () => busRoutes.find((r) => r.id === activeVehicle?.routeId) || busRoutes[0],
    [busRoutes, activeVehicle]
  );

  const sortedStops = useMemo(() => {
    if (!activeRoute) return [];
    return [...activeRoute.stops].sort((a, b) => a.order - b.order);
  }, [activeRoute]);

  const [stopFilter, setStopFilter] = useState<string>("all");
  const [studentSearch, setStudentSearch] = useState<string>("");
  const [lastRollCallAt, setLastRollCallAt] = useState<string | null>(null);

  // Add walk-up / substitute student to bus roster
  const [walkUpStudentId, setWalkUpStudentId] = useState<string>("");
  const [walkUpStopId, setWalkUpStopId] = useState<string>("");

  // Dispatch notice form
  const [noticeTitle, setNoticeTitle] = useState<string>("");
  const [noticeContent, setNoticeContent] = useState<string>("");

  useEffect(() => {
    if (sortedStops.length > 0 && !sortedStops.some((s) => s.id === walkUpStopId)) {
      setWalkUpStopId(sortedStops[0].id);
    }
    setStopFilter("all");
  }, [activeRoute?.id, sortedStops]);

  const rosterAssignments = useMemo(() => {
    return studentBusAssignments.filter(
      (a) => a.busId === activeVehicle?.id || a.routeId === activeRoute?.id
    );
  }, [studentBusAssignments, activeVehicle?.id, activeRoute?.id]);

  const filteredRoster = useMemo(() => {
    return rosterAssignments.filter((item) => {
      const matchesStop = stopFilter === "all" || item.stopId === stopFilter;
      const q = studentSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.studentName.toLowerCase().includes(q) ||
        item.grade.toLowerCase().includes(q) ||
        item.studentId.toLowerCase().includes(q);
      return matchesStop && matchesQuery;
    });
  }, [rosterAssignments, stopFilter, studentSearch]);

  const counts = useMemo(() => {
    let boarded = 0;
    let waiting = 0;
    let droppedOff = 0;
    let absent = 0;
    for (const r of rosterAssignments) {
      if (r.boardingStatus === "Boarded") boarded++;
      else if (r.boardingStatus === "Waiting at Stop") waiting++;
      else if (r.boardingStatus === "Dropped Off") droppedOff++;
      else if (r.boardingStatus === "Absent Today") absent++;
    }
    return {
      total: rosterAssignments.length,
      boarded,
      waiting,
      droppedOff,
      absent,
    };
  }, [rosterAssignments]);

  const activeRoadBlocks = useMemo(
    () => roadBlockReports.filter((rb) => rb.status === "Active"),
    [roadBlockReports]
  );

  const routeRoadBlocks = useMemo(
    () => activeRoadBlocks.filter((rb) => rb.routeId === activeRoute?.id),
    [activeRoadBlocks, activeRoute?.id]
  );

  const availableWalkUpStudents = useMemo(() => {
    const assignedIds = new Set(rosterAssignments.map((r) => r.studentId));
    return users.filter((u) => u.role === "student" && !assignedIds.has(u.id));
  }, [users, rosterAssignments]);

  const loadCloudTransport = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const res = await authFetch("/api/ecosystem/transport/snapshot");
      if (res.ok) {
        const snap = await res.json();
        setCloudTransport(snap);
        const tripsList = Array.isArray(snap.trips) ? snap.trips : [];
        const live = tripsList.find((t: any) => t.status === "EN_ROUTE") || null;
        setActiveTrip(live);
        setTripHistory(tripsList.filter((t: any) => t.status === "COMPLETED"));
      }
    } catch {
      // Fall back smoothly in preview/demo mode
    }
  }, []);

  useEffect(() => {
    if (firebaseUser || auth.currentUser) {
      void loadCloudTransport();
    }
  }, [firebaseUser, loadCloudTransport]);

  useEffect(() => {
    const onRealtime = () => {
      if (auth.currentUser) void loadCloudTransport();
    };
    window.addEventListener("eduhub-realtime", onRealtime);
    return () => window.removeEventListener("eduhub-realtime", onRealtime);
  }, [loadCloudTransport]);

  const stopGpsWatcher = useCallback(() => {
    if (watchIdRef.current !== null && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsStatus("idle");
  }, []);

  const startGpsWatcher = useCallback(
    (tripId?: string) => {
      if (!("geolocation" in navigator)) {
        setGpsStatus("error");
        setGpsError("Browser Geolocation API is unavailable on this device.");
        return;
      }
      stopGpsWatcher();
      setGpsError("");
      setGpsStatus("watching");

      watchIdRef.current = navigator.geolocation.watchPosition(
        async (pos) => {
          const now = Date.now();
          if (now - lastSentAtRef.current < 2500) return;
          lastSentAtRef.current = now;

          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const speedMph = pos.coords.speed ? Math.max(0, Math.round(pos.coords.speed * 2.23694)) : 18;
          const accuracy = pos.coords.accuracy;

          setGpsStatus("watching");
          setGpsError("");
          setLastGpsPing({
            lat,
            lng,
            speedMph,
            at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
          });

          if (activeVehicle) {
            updateBusVehicle(activeVehicle.id, {
              lat,
              lng,
              speedMph,
              status: "En Route",
            });
          }

          if (tripId && auth.currentUser) {
            try {
              await authFetch(`/api/ecosystem/transport/trips/${tripId}/location`, {
                method: "POST",
                body: JSON.stringify({ lat, lng, accuracy, speedMph }),
              });
            } catch {
              // Keep local map live even if transient network drop occurs
            }
          }
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGpsStatus("denied");
            setGpsError("Location permission denied. Enable browser GPS permissions to stream live bus coordinates.");
          } else {
            setGpsStatus("error");
            setGpsError(err.message || "Unable to read device GPS coordinates.");
          }
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    },
    [activeVehicle, stopGpsWatcher, updateBusVehicle]
  );

  useEffect(() => {
    if (activeTrip?.id && gpsStatus === "idle") {
      startGpsWatcher(activeTrip.id);
    }
    return () => {
      if (!activeTrip) {
        stopGpsWatcher();
      }
    };
  }, [activeTrip, gpsStatus, startGpsWatcher, stopGpsWatcher]);

  useEffect(() => () => stopGpsWatcher(), [stopGpsWatcher]);

  if (!currentUser || currentUser.role !== "driver") return null;

  const handleStartRouteTrip = async () => {
    setTripLoading(true);
    setGpsError("");
    try {
      let startedTrip: any = null;
      if (auth.currentUser) {
        const res = await authFetch("/api/ecosystem/transport/trips/start", { method: "POST" });
        const data = await res.json();
        if (!res.ok) {
          setGpsError(data.error || "Unable to start route.");
          setTripLoading(false);
          return;
        }
        startedTrip = data;
      } else {
        startedTrip = {
          id: `local-trip-${Date.now()}`,
          status: "EN_ROUTE",
          startedAt: new Date().toISOString(),
          busId: activeVehicle?.id,
          routeId: activeRoute?.id,
        };
      }
      setActiveTrip(startedTrip);
      if (activeVehicle) {
        updateBusVehicle(activeVehicle.id, { status: "En Route", speedMph: 22 });
      }
      startGpsWatcher(startedTrip.id);
      triggerPushSimulation(
        `${activeVehicle?.busNumber || "Bus"} Route Started`,
        "Live GPS telemetry is now broadcasting to assigned students and parents."
      );
    } catch (err: any) {
      setGpsError(err?.message || "Failed to start trip.");
    } finally {
      setTripLoading(false);
    }
  };

  const handleEndRouteTrip = async () => {
    if (!activeTrip) return;
    setTripLoading(true);
    try {
      let endedTrip: any = { ...activeTrip, status: "COMPLETED", endedAt: new Date().toISOString() };
      if (auth.currentUser && !String(activeTrip.id).startsWith("local-trip-")) {
        const res = await authFetch(`/api/ecosystem/transport/trips/${activeTrip.id}/end`, {
          method: "POST",
        });
        if (res.ok) {
          endedTrip = await res.json();
        }
      }
      stopGpsWatcher();
      setActiveTrip(null);
      setConfirmEndTrip(false);
      setTripHistory((prev) => [endedTrip, ...prev]);
      if (activeVehicle) {
        updateBusVehicle(activeVehicle.id, { status: "Parked", speedMph: 0 });
      }
      triggerPushSimulation("Route Completed", "Trip closed safely and archived to trip history.");
    } finally {
      setTripLoading(false);
    }
  };

  const syncPassengerAttendance = async (item: StudentBusAssignment, status: StudentBusAssignment["boardingStatus"]) => {
    updateStudentBoardingStatus(item.id, status);
    if (auth.currentUser) {
      const dbAssign = (cloudTransport?.studentAssignments || []).find(
        (a: any) => a.studentName?.toLowerCase() === item.studentName.toLowerCase()
      );
      if (dbAssign?.studentId) {
        void authFetch("/api/ecosystem/transport/passenger-attendance", {
          method: "POST",
          body: JSON.stringify({
            tripId: activeTrip?.id && !String(activeTrip.id).startsWith("local-trip-") ? activeTrip.id : null,
            studentId: dbAssign.studentId,
            stopId: dbAssign.pickupStopId || null,
            status,
          }),
        });
      }
    }
  };

  const handleStatusUpdate = (status: BusVehicle["status"]) => {
    if (!activeVehicle) return;
    updateBusVehicle(activeVehicle.id, {
      status,
      delayReason: status === "Delayed" ? activeVehicle.delayReason : "",
    });
    triggerPushSimulation(
      `${activeVehicle.busNumber} Status Updated`,
      `Trip status set to ${status} on ${activeRoute?.code || "Route"}.`
    );
  };

  const handleBatchBoarding = (
    fromStatus: StudentBusAssignment["boardingStatus"],
    toStatus: StudentBusAssignment["boardingStatus"]
  ) => {
    const targets = filteredRoster.filter((item) => item.boardingStatus === fromStatus);
    if (targets.length === 0) {
      triggerPushSimulation("No Matching Students", `No riders currently marked "${fromStatus}".`);
      return;
    }
    targets.forEach((item) => updateStudentBoardingStatus(item.id, toStatus));
    triggerPushSimulation(
      "Batch Attendance Updated",
      `Marked ${targets.length} student${targets.length > 1 ? "s" : ""} as ${toStatus}.`
    );
  };

  const handleSaveRollCallSummary = () => {
    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setLastRollCallAt(nowLabel);
    if (activeVehicle) {
      updateBusVehicle(activeVehicle.id, {
        onboardCount: Math.max(counts.boarded, activeVehicle.onboardCount),
      });
    }
    triggerPushSimulation(
      `Attendance Synced · ${activeVehicle?.busNumber || "Shuttle"}`,
      `${counts.boarded} boarded, ${counts.waiting} waiting, ${counts.absent} absent (${nowLabel}).`
    );
  };

  const handleBoardWalkUpStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkUpStudentId || !activeRoute || !activeVehicle || !walkUpStopId) return;
    const stu = users.find((u) => u.id === walkUpStudentId);
    if (!stu) return;

    assignStudentToBus({
      studentId: stu.id,
      studentName: stu.name,
      grade: stu.studentInfo?.grade || "Grade 11",
      division: stu.studentInfo?.division || "A",
      parentEmail: stu.studentInfo?.parents?.[0]?.email || "parent@eduhub.com",
      routeId: activeRoute.id,
      busId: activeVehicle.id,
      stopId: walkUpStopId,
      boardingStatus: "Boarded",
      arrivalAlertEnabled: true,
    });
    setWalkUpStudentId("");
    triggerPushSimulation(
      "Rider Checked In",
      `${stu.name} assigned to ${activeVehicle.busNumber} and marked Boarded.`
    );
  };

  const handleSendDriverAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeContent.trim() || !activeVehicle) return;
    const title =
      noticeTitle.trim() ||
      `Transit Update: ${activeVehicle.busNumber} (${activeRoute?.code || "Route"})`;
    addAnnouncement({
      title,
      content: noticeContent.trim(),
      isPinned: true,
      isScheduled: false,
    });
    triggerPushSimulation("Route Notice Published", title);
    setNoticeTitle("");
    setNoticeContent("");
  };

  const getBoardingButtonStyle = (
    current: StudentBusAssignment["boardingStatus"],
    option: StudentBusAssignment["boardingStatus"]
  ) => {
    const isActive = current === option;
    if (!isActive) {
      return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700";
    }
    switch (option) {
      case "Boarded":
        return "bg-emerald-600 text-white";
      case "Dropped Off":
        return "bg-indigo-600 text-white";
      case "Absent Today":
        return "bg-rose-600 text-white";
      default:
        return "bg-amber-600 text-white";
    }
  };

  return (
    <div className="space-y-6 text-left font-sans" id="driver-portal">
      {/* Driver Shift Command Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
              <span className="font-bold text-sky-700 dark:text-sky-400 uppercase tracking-wider">
                Driver Operations Portal
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentUser.arkId || "DRV-00104"}</span>
              <span aria-hidden="true">·</span>
              <span>{currentUser.driverInfo?.licenseNumber || "CDL Verified"}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {activeVehicle?.busNumber} — {activeRoute?.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Driver: {currentUser.name} · {activeRoute?.code} ({activeRoute?.direction}) ·{" "}
              <span className="font-mono tabular-nums">
                Load {activeVehicle?.onboardCount ?? 0}/{activeVehicle?.capacity ?? 40} seats
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              {busVehicles.map((bus) => {
                const isSelected = bus.id === activeVehicle?.id;
                return (
                  <button
                    key={bus.id}
                    type="button"
                    onClick={() => setSelectedBusId(bus.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                    }`}
                  >
                    {bus.busNumber}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("roadblocks")}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <AlertOctagon className="h-3.5 w-3.5" /> Report Roadblock
            </button>
          </div>
        </div>

        {/* Pre-Trip Confirmation & Active Trip Geolocation Lifecycle */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {!activeTrip ? (
            <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-extrabold text-sky-800 dark:text-sky-300 uppercase tracking-wider">
                  <LocateFixed className="h-4 w-4" /> Pre-Trip Confirmation Ready
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Route: <strong>{activeRoute?.code} — {activeRoute?.name}</strong> · {sortedStops.length} scheduled stops · {counts.total} assigned riders. Starting the route activates real-time GPS sharing to parents &amp; students.
                </p>
              </div>
              <button
                type="button"
                disabled={tripLoading}
                onClick={() => void handleStartRouteTrip()}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-sm disabled:opacity-60"
              >
                <Play className="h-4 w-4 fill-white" /> {tripLoading ? "Starting..." : "Start Route"}
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  LIVE ROUTE ACTIVE ({activeRoute?.code})
                  {lastGpsPing && (
                    <span className="font-mono font-semibold text-[11px] text-emerald-700 dark:text-emerald-400">
                      · GPS {lastGpsPing.lat.toFixed(4)}, {lastGpsPing.lng.toFixed(4)} ({lastGpsPing.speedMph} mph · {lastGpsPing.at})
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Browser Geolocation watchPosition is active. Live map coordinates are streaming to verified student and parent dashboards.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(gpsStatus === "denied" || gpsStatus === "error") && (
                  <button
                    type="button"
                    onClick={() => startGpsWatcher(activeTrip.id)}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Retry GPS
                  </button>
                )}
                {!confirmEndTrip ? (
                  <button
                    type="button"
                    onClick={() => setConfirmEndTrip(true)}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-white" /> End Route
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-rose-200 dark:border-rose-800">
                    <button
                      type="button"
                      disabled={tripLoading}
                      onClick={() => void handleEndRouteTrip()}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm End
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmEndTrip(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {gpsError && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center justify-between gap-2">
              <span>{gpsError}</span>
              <button
                type="button"
                onClick={() => startGpsWatcher(activeTrip?.id)}
                className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold cursor-pointer shrink-0"
              >
                Retry Permission
              </button>
            </div>
          )}
        </div>

        {/* Live Trip Status Controls & Telemetry Strip */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 mr-1.5">
              Trip Status:
            </span>
            {(
              ["En Route", "Approaching Stop", "Delayed", "At Campus Gate", "Parked"] as const
            ).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusUpdate(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeVehicle?.status === status
                    ? status === "Delayed"
                      ? "bg-rose-600 text-white"
                      : "bg-sky-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs font-mono tabular-nums">
            <div>
              <span className="text-[10px] text-slate-400 uppercase block">Assigned</span>
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {counts.total}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase block">Boarded</span>
              <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                {counts.boarded}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase block">Waiting</span>
              <span className="text-base font-extrabold text-amber-600 dark:text-amber-400">
                {counts.waiting}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase block">Absent</span>
              <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">
                {counts.absent}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase block">Roadblocks</span>
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {routeRoadBlocks.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Driver Portal Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("attendance")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "attendance"
                ? "bg-sky-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <ClipboardCheck className="h-4 w-4" /> Student Attendance ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("map")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "map"
                ? "bg-sky-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <MapIcon className="h-4 w-4" /> Live Route Map
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("roadblocks")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "roadblocks"
                ? "bg-rose-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <AlertOctagon className="h-4 w-4" /> Report Roadblocks ({activeRoadBlocks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("dispatch")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "dispatch"
                ? "bg-sky-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <MessageSquare className="h-4 w-4" /> Dispatch & Notices
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === "history"
                ? "bg-sky-600 text-white"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <History className="h-4 w-4" /> Trip History ({tripHistory.length})
          </button>
        </div>

        {activeVehicle && (
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${activeVehicle.lat.toFixed(6)},${activeVehicle.lng.toFixed(6)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            Open Current Pin in Google Maps
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {/* TAB 1: STUDENT ATTENDANCE & BOARDING ROLL CALL */}
      {activeTab === "attendance" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-sky-600" />
                  Student Boarding Attendance — {activeVehicle?.busNumber}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Mark riders as Boarded, Dropped Off, or Absent Today. Updates sync live to parents and school administration.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleBatchBoarding("Waiting at Stop", "Boarded")}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  Board All Waiting
                </button>
                <button
                  type="button"
                  onClick={() => handleBatchBoarding("Boarded", "Dropped Off")}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  Drop Off All Boarded
                </button>
              </div>
            </div>

            {/* Filter by Stop + Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setStopFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    stopFilter === "all"
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  All Stops ({rosterAssignments.length})
                </button>
                {sortedStops.map((stop) => {
                  const stopCount = rosterAssignments.filter((r) => r.stopId === stop.id).length;
                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => setStopFilter(stop.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                        stopFilter === stop.id
                          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      Stop #{stop.order} ({stopCount})
                    </button>
                  );
                })}
              </div>

              <div className="relative sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search student or grade..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Attendance Student Rows */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRoster.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  No students assigned to this stop filter yet. Add a walk-up rider on the right panel or switch stops.
                </div>
              ) : (
                filteredRoster.map((item) => {
                  const stop = sortedStops.find((s) => s.id === item.stopId);
                  return (
                    <div
                      key={item.id}
                      className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {item.studentName}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {item.grade} · Div {item.division}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {stop ? `Stop #${stop.order}: ${stop.name}` : item.stopId}
                          </span>
                          {stop && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{stop.scheduledTime}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.arrivalAlertEnabled ? "Parent Alerts Enabled" : "Alerts Muted"}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {(
                          ["Waiting at Stop", "Boarded", "Dropped Off", "Absent Today"] as const
                        ).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => {
                              void syncPassengerAttendance(item, status);
                              triggerPushSimulation(
                                `${item.studentName} Marked ${status}`,
                                `${activeVehicle?.busNumber || "Shuttle"} boarding roster synced.`
                              );
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${getBoardingButtonStyle(
                              item.boardingStatus,
                              status
                            )}`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lastRollCallAt
                  ? `Last roll call synced at ${lastRollCallAt} · ${counts.boarded} onboard`
                  : "Confirm trip attendance once all riders at current stop are checked in."}
              </div>
              <button
                type="button"
                onClick={handleSaveRollCallSummary}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="h-4 w-4" /> Sync Trip Attendance Log
              </button>
            </div>
          </div>

          {/* Right Sidebar: Stop Sequence + Walk-Up Check-in + Map Shortcut */}
          <div className="xl:col-span-4 space-y-5">
            {/* Walk-up / Substitute Rider Assignment */}
            <form
              onSubmit={handleBoardWalkUpStudent}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
            >
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-sky-600" /> Check In Walk-Up Student
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Board an enrolled student onto {activeVehicle?.busNumber} who isn&apos;t yet listed on this trip roster.
              </p>
              <select
                value={walkUpStudentId}
                onChange={(e) => setWalkUpStudentId(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                <option value="">Select enrolled student...</option>
                {availableWalkUpStudents.map((stu) => (
                  <option key={stu.id} value={stu.id}>
                    {stu.name} ({stu.studentInfo?.grade || "Grade 11"})
                  </option>
                ))}
              </select>
              <select
                value={walkUpStopId}
                onChange={(e) => setWalkUpStopId(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              >
                {sortedStops.map((st) => (
                  <option key={st.id} value={st.id}>
                    Stop #{st.order}: {st.name} ({st.scheduledTime})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={availableWalkUpStudents.length === 0}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" /> Assign & Mark Boarded
              </button>
            </form>

            {/* Quick Navigation to Map & Roadblock Reporting */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Navigation className="h-4 w-4 text-sky-600" /> Route Navigation & Hazards
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Inspect upcoming stops on Google Maps or drop a roadblock pin to automatically calculate a detour and notify families.
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("map")}
                  className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MapIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Open Interactive Route Map
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("roadblocks")}
                  className="w-full py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <AlertOctagon className="h-4 w-4" /> Pin Roadblock on Google Maps
                </button>
              </div>
            </div>

            {/* Ordered Route Timetable Summary */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-500" /> Route Stop Schedule
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {sortedStops.map((stop) => {
                  const waitingHere = rosterAssignments.filter(
                    (r) => r.stopId === stop.id && r.boardingStatus === "Waiting at Stop"
                  ).length;
                  return (
                    <div key={stop.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {stop.order}. {stop.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {stop.address} · {waitingHere} waiting
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                        {stop.scheduledTime}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE ROUTE MAP & STOPS */}
      {activeTab === "map" && (
        <SchoolBusTracker
          mapsQuotaExceeded={mapsQuotaExceeded}
          onNavigate={onNavigate}
          defaultShowDriverConsole={false}
          initialRouteId={activeVehicle?.routeId}
          initialBusId={activeVehicle?.id}
          embeddedMode={true}
        />
      )}

      {/* TAB 3: REPORT ROADBLOCKS CONSOLE + MAP */}
      {activeTab === "roadblocks" && (
        <SchoolBusTracker
          mapsQuotaExceeded={mapsQuotaExceeded}
          onNavigate={onNavigate}
          defaultShowDriverConsole={true}
          initialRouteId={activeVehicle?.routeId}
          initialBusId={activeVehicle?.id}
          embeddedMode={true}
        />
      )}

      {/* TAB 4: DISPATCH & ROUTE NOTICES */}
      {activeTab === "dispatch" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSendDriverAnnouncement}
            className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-4 text-xs"
          >
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Send className="h-4 w-4 text-sky-600" /> Broadcast Route Update to Families
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Send an instant transit notice to parents and students assigned to {activeVehicle?.busNumber}.
              </p>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Headline
              </label>
              <input
                type="text"
                placeholder={`e.g., ${activeVehicle?.busNumber} Running 8 Min Behind Due to Detour`}
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="font-bold text-slate-700 dark:text-slate-300 block">
                Message Details
              </label>
              <textarea
                rows={4}
                required
                placeholder="Enter pickup gate updates, detour notes, or substitute shuttle details..."
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Publish Route Announcement
            </button>
          </form>

          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 space-y-4 text-xs">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="h-4 w-4 text-indigo-600" /> School Dispatch & Emergency Desk
            </h2>
            <div className="space-y-2.5 border-y border-slate-100 dark:border-slate-800 py-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Assigned Attendant</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {activeVehicle?.attendantName || "Assigned Staff"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Driver Direct Line</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {activeVehicle?.driverPhone || currentUser.driverInfo?.phone}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Campus Admin Contact</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  Principal Arthur Pendelton
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerMessengerRedirect(
                  "admin1",
                  `Dispatch message from ${currentUser.name} (${activeVehicle?.busNumber || "Shuttle"}): `
                );
                onNavigate?.("messenger");
              }}
              className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" /> Open Direct Chat with School Dispatch
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: COMPLETED TRIP HISTORY */}
      {activeTab === "history" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="h-4 w-4 text-sky-600" /> Completed Route Trip History
          </h2>
          {tripHistory.length === 0 ? (
            <p className="py-8 text-center text-slate-400">
              Completed trips from your shifts will appear here once you click End Route.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {tripHistory.map((t) => (
                <div key={t.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      Trip {String(t.id).slice(0, 8)} · {t.status}
                    </span>
                    <p className="text-slate-500 mt-0.5 font-mono">
                      Started: {t.startedAt ? new Date(t.startedAt).toLocaleString() : "N/A"} · Ended:{" "}
                      {t.endedAt ? new Date(t.endedAt).toLocaleString() : "N/A"}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold">
                    Archived
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
