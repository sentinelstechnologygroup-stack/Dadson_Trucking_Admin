import { useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Truck, MapPin, AlertTriangle, Package } from "lucide-react";
import L from "leaflet";

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// SVG pin factory
function makeSvgIcon(color, size = 28) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.3}" viewBox="0 0 28 36">
      <path d="M14 0C6.27 0 0 6.27 0 14c0 10.5 14 22 14 22S28 24.5 28 14C28 6.27 21.73 0 14 0z"
            fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="14" cy="14" r="5" fill="white" opacity="0.9"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [size, size * 1.3],
    iconAnchor: [size / 2, size * 1.3],
    popupAnchor: [0, -(size * 1.3)],
  });
}

const ICONS = {
  driver:   makeSvgIcon("#2563eb"),   // blue
  pickup:   makeSvgIcon("#16a34a"),   // green
  delivery: makeSvgIcon("#dc2626"),   // red
  issue:    makeSvgIcon("#ea580c"),   // orange
};

// US city coordinate lookup — approximate centers used for demo
const CITY_COORDS = {
  "Chicago": [41.878, -87.629],
  "Dallas": [32.776, -96.797],
  "Houston": [29.760, -95.369],
  "Los Angeles": [34.052, -118.243],
  "New York": [40.712, -74.006],
  "Atlanta": [33.749, -84.388],
  "Memphis": [35.149, -90.048],
  "Nashville": [36.174, -86.767],
  "Denver": [39.739, -104.984],
  "Phoenix": [33.448, -112.074],
  "Seattle": [47.606, -122.332],
  "Miami": [25.761, -80.191],
  "Philadelphia": [39.952, -75.165],
  "Detroit": [42.331, -83.045],
  "Kansas City": [39.099, -94.578],
  "St. Louis": [38.627, -90.199],
  "Minneapolis": [44.977, -93.265],
  "Charlotte": [35.227, -80.843],
  "Indianapolis": [39.768, -86.158],
  "Columbus": [39.961, -82.998],
  "Austin": [30.267, -97.743],
  "Jacksonville": [30.332, -81.655],
  "Louisville": [38.252, -85.758],
  "Baltimore": [39.290, -76.612],
  "Milwaukee": [43.038, -87.906],
  "San Antonio": [29.424, -98.493],
  "Portland": [45.523, -122.676],
  "Las Vegas": [36.174, -115.136],
  "Oklahoma City": [35.467, -97.516],
  "El Paso": [31.761, -106.485],
  "Tulsa": [36.153, -95.992],
  "Albuquerque": [35.084, -106.650],
  "Omaha": [41.258, -95.938],
  "Cleveland": [41.499, -81.694],
  "Cincinnati": [39.103, -84.512],
  "Pittsburgh": [40.440, -79.995],
  "Raleigh": [35.779, -78.638],
  "Richmond": [37.540, -77.433],
  "New Orleans": [29.951, -90.071],
  "Tampa": [27.947, -82.458],
  "Sacramento": [38.581, -121.494],
  "Salt Lake City": [40.760, -111.891],
  "Little Rock": [34.746, -92.289],
  "Baton Rouge": [30.451, -91.187],
  "Des Moines": [41.586, -93.624],
};

function getCityCoords(city) {
  if (!city) return null;
  // Try exact match
  if (CITY_COORDS[city]) return CITY_COORDS[city];
  // Try partial match
  const key = Object.keys(CITY_COORDS).find(k => city.toLowerCase().includes(k.toLowerCase()));
  return key ? CITY_COORDS[key] : null;
}

function getDriverCoords(load) {
  // Estimate driver position based on status
  const origin = getCityCoords(load.origin_city);
  const dest   = getCityCoords(load.destination_city);
  if (!origin && !dest) return null;
  if (!origin) return dest;
  if (!dest) return origin;
  if (load.status === "at_pickup") return origin;
  if (load.status === "in_transit") return [
    (origin[0] + dest[0]) / 2 + (Math.random() - 0.5) * 0.5,
    (origin[1] + dest[1]) / 2 + (Math.random() - 0.5) * 0.5,
  ];
  if (load.status === "at_delivery") return dest;
  return origin;
}

const ACTIVE_STATUSES = ["assigned", "at_pickup", "in_transit", "at_delivery"];

const STATUS_LABELS = {
  assigned: "Assigned",
  at_pickup: "At Pickup",
  in_transit: "In Transit",
  at_delivery: "At Delivery",
};

function LoadPopup({ load, navigate }) {
  return (
    <div className="min-w-[200px]">
      <div className="font-bold text-slate-800 text-sm">#{load.load_number}</div>
      <div className="text-xs text-slate-500 mt-0.5">{load.driver_name}</div>
      <div className="flex items-center gap-1.5 mt-2">
        <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
          {STATUS_LABELS[load.status] || load.status}
        </span>
      </div>
      <div className="text-xs text-slate-600 mt-1.5">
        {load.origin_city} → {load.destination_city}
      </div>
      {load.delivery_date && (
        <div className="text-xs text-slate-400 mt-0.5">ETA: {load.delivery_date}</div>
      )}
      <button
        onClick={() => navigate(`/Loads/${load.id}`)}
        className="mt-2 flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
      >
        Open Load Detail <ExternalLink className="w-3 h-3" />
      </button>
    </div>
  );
}

export default function DispatchMap({ loads = [], issues = [] }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const activeLoads = useMemo(
    () => loads.filter(l => ACTIVE_STATUSES.includes(l.status)),
    [loads]
  );

  const issueLoadIds = useMemo(
    () => new Set(issues.filter(i => i.status === "open").map(i => i.load_id)),
    [issues]
  );

  const pins = useMemo(() => {
    const result = [];
    activeLoads.forEach(load => {
      const hasIssue = issueLoadIds.has(load.id);
      const origin   = getCityCoords(load.origin_city);
      const dest     = getCityCoords(load.destination_city);
      const driverPos = getDriverCoords(load);

      if (driverPos && (filter === "all" || filter === "drivers")) {
        result.push({
          key: `driver-${load.id}`,
          pos: driverPos,
          icon: hasIssue ? ICONS.issue : ICONS.driver,
          load,
          type: "driver",
        });
      }
      if (origin && (filter === "all" || filter === "pickups")) {
        result.push({
          key: `pickup-${load.id}`,
          pos: origin,
          icon: ICONS.pickup,
          load,
          type: "pickup",
        });
      }
      if (dest && (filter === "all" || filter === "deliveries")) {
        result.push({
          key: `delivery-${load.id}`,
          pos: dest,
          icon: ICONS.delivery,
          load,
          type: "delivery",
        });
      }
    });
    return result;
  }, [activeLoads, issueLoadIds, filter]);

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-800">Live Dispatch Map</h2>
          <span className="text-xs text-slate-500 font-medium">{activeLoads.length} active loads</span>
        </div>
        <div className="flex items-center gap-1">
          {["all", "drivers", "pickups", "deliveries"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`h-6 px-2.5 rounded text-[11px] font-medium capitalize transition-colors ${
                filter === f ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 bg-slate-50 border-b border-slate-100 flex-wrap">
        <LegendDot color="bg-blue-600" label="Driver" />
        <LegendDot color="bg-green-600" label="Pickup" />
        <LegendDot color="bg-red-600" label="Delivery" />
        <LegendDot color="bg-orange-500" label="Has Issue" />
      </div>

      {/* Map */}
      <div className="h-[340px] z-0 relative">
        <MapContainer
          center={[39.5, -98.35]}
          zoom={4}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={false}
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          {pins.map(pin => (
            <Marker key={pin.key} position={pin.pos} icon={pin.icon}>
              <Popup>
                <LoadPopup load={pin.load} navigate={navigate} />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${color}`} />
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  );
}