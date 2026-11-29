import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatusBadge from './StatusBadge';
import { CATEGORY_COLORS } from '../utils/constants';
import { MapPin, ArrowRight } from 'lucide-react';

const getCategoryKey = (rawCategory = '') => {
  if (!rawCategory) return 'Other';
  const c = rawCategory.trim().toLowerCase();
  if (c.includes('pothole')) return 'Potholes';
  if (c.includes('water')) return 'Water Leakage';
  if (c.includes('light') || c.includes('lamp')) return 'Damaged Streetlights';
  if (c.includes('garbage') || c.includes('waste') || c.includes('dump') || c.includes('debris')) return 'Garbage Accumulation';
  if (c.includes('drain') || c.includes('sewer') || c.includes('manhole') || c.includes('gutter')) return 'Drainage Issues';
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
        border: ${isSelected ? '3px solid #0F2A5C' : '2px solid white'};
        box-shadow: ${isSelected ? '0 4px 12px rgba(15,42,92,0.45)' : '0 2px 6px rgba(0,0,0,0.25)'};
        transition: all 200ms ease;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background-color: white;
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

const FlyToReport = ({ targetCoord, zoom = 15 }) => {
  const map = useMap();
  useEffect(() => {
    if (targetCoord && targetCoord[0] && targetCoord[1]) {
      map.flyTo(targetCoord, zoom, { duration: 1.2 });
    }
  }, [targetCoord, zoom, map]);
  return null;
};

const FitBoundsToMarkers = ({ reports }) => {
  const map = useMap();
  useEffect(() => {
    if (!reports || reports.length === 0) return;
    const validCoords = reports
      .filter((r) => r.location?.coordinates && r.location.coordinates.length >= 2)
      .map((r) => [r.location.coordinates[1], r.location.coordinates[0]]);

    if (validCoords.length > 0) {
      const bounds = L.latLngBounds(validCoords);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [reports, map]);
  return null;
};

const MapView = ({
  reports = [],
  center = [19.0760, 72.8777],
  zoom = 12,
  height = '480px',
  selectedReportId = null,
  onSelectReport = null,
  flyToCoord = null,
  showLegend = true,
  autoFit = true
}) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const isDashboardView = location.pathname.startsWith('/app') || isAuthenticated;

  return (
    <div
      style={{ height }}
      className="w-full rounded-2xl overflow-hidden border border-slate-200 relative z-0 bg-slate-100 shadow-2xs"
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        {autoFit && <FitBoundsToMarkers reports={reports} />}
        <FlyToReport targetCoord={flyToCoord} zoom={15} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {reports.map((report) => {
          if (!report.location?.coordinates || report.location.coordinates.length < 2) {
            return null;
          }
          const [lng, lat] = report.location.coordinates;
          const isSelected = selectedReportId === report._id;
          const detailUrl = isDashboardView
            ? `/app/reports/${report._id}`
            : `/reports/${report._id}`;

          return (
            <Marker
              key={report._id}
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
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {report.reportCode}
                    </span>
                    <StatusBadge status={report.status} />
                  </div>
                  <h4 className="font-semibold text-slate-900 leading-snug">
                    {report.title}
                  </h4>
                  <div className="flex items-start gap-1 text-slate-500 text-[11px]">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                    <span className="truncate">{report.addressLabel}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">
                      {report.category}
                    </span>
                    <Link
                      to={detailUrl}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4ED8] hover:underline"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Small Legend Overlay */}
      {showLegend && (
        <div className="hidden sm:flex absolute bottom-3 left-3 z-[1000] bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-sm items-center gap-3 text-[11px] font-medium text-slate-700 pointer-events-auto">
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