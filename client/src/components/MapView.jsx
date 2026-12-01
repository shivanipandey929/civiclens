import React, { useEffect, useState, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { CATEGORY_COLORS } from '../utils/constants';
import { MapPin, ArrowRight } from 'lucide-react';

const MUMBAI_CENTER = [19.076, 72.8777];

const isWithinMumbai = (lat, lng) =>
  typeof lat === 'number' &&
  typeof lng === 'number' &&
  lat >= 18.89 &&
  lat <= 19.27 &&
  lng >= 72.77 &&
  lng <= 72.99;

const getCategoryKey = (rawCategory = '') => {
  if (!rawCategory) return 'Other';
  const c = rawCategory.trim().toLowerCase();
  if (c.includes('pothole')) return 'Potholes';
  if (c.includes('water')) return 'Water Leakage';
  if (c.includes('light') || c.includes('lamp')) return 'Damaged Streetlights';
  if (c.includes('garbage') || c.includes('waste') || c.includes('dump') || c.includes('debris')) {
    return 'Garbage Accumulation';
  }
  if (c.includes('drain') || c.includes('sewer') || c.includes('manhole') || c.includes('gutter')) {
    return 'Drainage Issues';
  }
  return 'Other';
};

const createCustomPin = (category, isSelected = false) => {
  const catKey = getCategoryKey(category);
  const cat = CATEGORY_COLORS[catKey] || CATEGORY_COLORS.Other;
  const color = cat.color;

  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${color};
        width: ${isSelected ? '34px' : '28px'};
        height: ${isSelected ? '34px' : '28px'};
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: ${isSelected ? '3px solid #000000' : '2px solid #FFFFFF'};
        box-shadow: ${isSelected ? '0 4px 12px rgba(0,0,0,0.5)' : '0 2px 6px rgba(0,0,0,0.25)'};
        transition: transform 150ms ease;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background-color: #FFFFFF;
          border-radius: 50%;
          transform: rotate(45deg);
        "></div>
      </div>
    `,
    iconSize: isSelected ? [34, 34] : [28, 28],
    iconAnchor: isSelected ? [17, 34] : [14, 28],
    popupAnchor: isSelected ? [0, -34] : [0, -28]
  });
};

const createClusterIcon = (count) => {
  const size = count >= 10 ? 40 : 34;
  return L.divIcon({
    className: 'custom-cluster-marker',
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        border-radius: 9999px;
        background-color: #000000;
        color: #FFFFFF;
        border: 2.5px solid #FFFFFF;
        box-shadow: 0 3px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 12px;
        font-family: Inter, sans-serif;
      ">
        ${count}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
};

const FlyToReport = ({ targetCoord, zoom = 15 }) => {
  const map = useMap();
  useEffect(() => {
    if (targetCoord && isWithinMumbai(targetCoord[0], targetCoord[1])) {
      map.flyTo(targetCoord, zoom, { duration: 1.0 });
    }
  }, [targetCoord, zoom, map]);
  return null;
};

const FitBoundsToMarkers = ({ reports }) => {
  const map = useMap();
  const lastSignatureRef = useRef('');

  useEffect(() => {
    if (!reports || reports.length === 0) return;
    const validCoords = reports
      .filter((r) => {
        const c = r.location?.coordinates;
        return c && c.length >= 2 && isWithinMumbai(c[1], c[0]);
      })
      .map((r) => [r.location.coordinates[1], r.location.coordinates[0]]);

    const signature = reports.map((r) => r._id).join('|');
    if (validCoords.length > 0 && signature !== lastSignatureRef.current) {
      lastSignatureRef.current = signature;
      const bounds = L.latLngBounds(validCoords);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [reports, map]);
  return null;
};

const PopupController = ({ selectedReportId, markerRefs }) => {
  const map = useMap();
  const lastSelectedIdRef = useRef(null);

  useEffect(() => {
    if (!selectedReportId) {
      if (lastSelectedIdRef.current !== null) {
        map.closePopup();
      }
      lastSelectedIdRef.current = null;
      return;
    }

    if (lastSelectedIdRef.current === selectedReportId) return;
    lastSelectedIdRef.current = selectedReportId;

    const timer = setTimeout(() => {
      const marker = markerRefs.current[selectedReportId];
      if (marker && typeof marker.openPopup === 'function') {
        marker.openPopup();
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [selectedReportId, markerRefs, map]);

  return null;
};

const ZoomListener = ({ onZoomChange }) => {
  const map = useMapEvents({
    zoomend: () => onZoomChange(map.getZoom())
  });
  return null;
};

const ClusterMarker = ({ cluster }) => {
  const map = useMap();
  return (
    <Marker
      position={cluster.center}
      icon={createClusterIcon(cluster.items.length)}
      eventHandlers={{
        click: () => {
          const bounds = L.latLngBounds(
            cluster.items.map((r) => [r.location.coordinates[1], r.location.coordinates[0]])
          );
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
        }
      }}
    />
  );
};

const MapView = ({
  reports = [],
  center = MUMBAI_CENTER,
  zoom = 11,
  height = '480px',
  selectedReportId = null,
  onSelectReport = null,
  flyToCoord = null,
  showLegend = true,
  autoFit = true,
  cluster = true
}) => {
  const [currentZoom, setCurrentZoom] = useState(zoom);
  const markerRefs = useRef({});

  // Filter strictly to valid coordinates inside Mumbai so outliers never break bounds
  const mumbaiReports = useMemo(
    () =>
      (reports || []).filter((r) => {
        const c = r.location?.coordinates;
        return c && c.length >= 2 && isWithinMumbai(c[1], c[0]);
      }),
    [reports]
  );

  // Lightweight grid clustering when zoomed out (< 14) and cluster mode enabled
  const { clusters, singles } = useMemo(() => {
    if (!cluster || currentZoom >= 14 || mumbaiReports.length <= 6) {
      return { clusters: [], singles: mumbaiReports };
    }

    // Grid cell size shrinks as zoom increases
    const gridDeg = currentZoom <= 11 ? 0.035 : currentZoom === 12 ? 0.02 : 0.01;
    const buckets = new Map();

    mumbaiReports.forEach((report) => {
      const [lng, lat] = report.location.coordinates;
      const cellKey = `${Math.floor(lat / gridDeg)}:${Math.floor(lng / gridDeg)}`;
      if (!buckets.has(cellKey)) buckets.set(cellKey, []);
      buckets.get(cellKey).push(report);
    });

    const clusterList = [];
    const singleList = [];

    buckets.forEach((items) => {
      // Never hide a currently selected report inside a cluster
      const hasSelected = selectedReportId && items.some((r) => r._id === selectedReportId);
      if (items.length >= 2 && !hasSelected) {
        const avgLat =
          items.reduce((sum, r) => sum + r.location.coordinates[1], 0) / items.length;
        const avgLng =
          items.reduce((sum, r) => sum + r.location.coordinates[0], 0) / items.length;
        clusterList.push({
          id: items.map((i) => i._id).join('-'),
          center: [avgLat, avgLng],
          items
        });
      } else {
        singleList.push(...items);
      }
    });

    return { clusters: clusterList, singles: singleList };
  }, [mumbaiReports, cluster, currentZoom, selectedReportId]);

  return (
    <div
      style={{ height }}
      className="w-full rounded-[12px] overflow-hidden border border-[#E2E2E2] dark:border-[#262626] relative z-0 bg-[#F3F3F3] dark:bg-[#1C1C1C]"
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <ZoomListener onZoomChange={setCurrentZoom} />
        {autoFit && <FitBoundsToMarkers reports={mumbaiReports} />}
        <FlyToReport targetCoord={flyToCoord} zoom={15} />
        <PopupController selectedReportId={selectedReportId} markerRefs={markerRefs} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {clusters.map((c) => (
          <ClusterMarker key={c.id} cluster={c} />
        ))}

        {singles.map((report) => {
          const [lng, lat] = report.location.coordinates;
          const isSelected = selectedReportId === report._id;

          return (
            <Marker
              key={report._id}
              ref={(el) => {
                if (el) markerRefs.current[report._id] = el;
                else delete markerRefs.current[report._id];
              }}
              position={[lat, lng]}
              icon={createCustomPin(report.category, isSelected)}
              eventHandlers={{
                click: () => {
                  if (onSelectReport) onSelectReport(report);
                }
              }}
            >
              <Popup className="civiclens-popup">
                <div className="p-2 space-y-2 text-xs" style={{ minWidth: '220px' }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#545454]">
                      {report.reportCode}
                    </span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h4 className="font-bold text-[#000000] leading-snug text-xs">
                    {report.title}
                  </h4>
                  <div className="flex items-start gap-1 text-[#545454] text-xs">
                    <MapPin className="w-3.5 h-3.5 text-[#545454] shrink-0 mt-0.5" />
                    <span className="truncate">{report.addressLabel}</span>
                  </div>
                  <div className="pt-2 border-t border-[#E2E2E2] flex items-center justify-between">
                    <span className="text-xs text-[#545454] font-medium">
                      {report.category}
                    </span>
                    <Link
                      to={`/reports/${report._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#276EF1] hover:underline"
                    >
                      <span>View report</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {showLegend && (
        <div className="hidden sm:flex absolute bottom-3 left-3 z-[400] bg-white/95 dark:bg-[#141414]/95 px-3 py-1.5 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] shadow-sm items-center gap-3 text-xs font-medium text-[#000000] dark:text-[#FFFFFF] pointer-events-auto">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
            <span>Potholes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
            <span>Water</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
            <span>Streetlights</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span>Garbage</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" />
            <span>Drainage</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
