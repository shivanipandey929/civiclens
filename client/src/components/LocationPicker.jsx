import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Search } from 'lucide-react';
import axios from 'axios';

// Distinct location pin for picker
const pickerIcon = L.divIcon({
  className: 'custom-picker-pin',
  html: `
    <div style="
      background-color: #1D4ED8;
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid white;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.3);
    ">
      <div style="
        width: 10px;
        height: 10px;
        background-color: white;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 32]
});

// Click handler on map
const MapClickHandler = ({ onLocationSelected }) => {
  useMapEvents({
    click(e) {
      onLocationSelected(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
};

// View updater
const UpdateView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 15);
    }
  }, [center, map]);
  return null;
};

const LocationPicker = ({
  latitude = 19.0760,
  longitude = 72.8777,
  addressLabel = 'Bandra West, Mumbai',
  onChange
}) => {
  const [position, setPosition] = useState([latitude, longitude]);
  const [address, setAddress] = useState(addressLabel);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);

  useEffect(() => {
    if (latitude && longitude) {
      setPosition([latitude, longitude]);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    if (addressLabel) {
      setAddress(addressLabel);
    }
  }, [addressLabel]);

  // Reverse geocode lat,lng to human-readable address
  const reverseGeocode = async (lat, lng) => {
    setIsGeocoding(true);
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (res.data && res.data.display_name) {
        const parts = res.data.display_name.split(',').slice(0, 3).join(', ');
        setAddress(parts);
        onChange({ lat, lng, addressLabel: parts });
      } else {
        const fallback = `Coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
        setAddress(fallback);
        onChange({ lat, lng, addressLabel: fallback });
      }
    } catch {
      const fallback = `Location near ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      setAddress(fallback);
      onChange({ lat, lng, addressLabel: fallback });
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleMapClick = (lat, lng) => {
    setPosition([lat, lng]);
    reverseGeocode(lat, lng);
  };

  // Browser Geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setIsGeocoding(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition([lat, lng]);
        reverseGeocode(lat, lng);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setIsGeocoding(false);
        alert('Could not retrieve current location. Please click on the map to place the pin.');
      },
      { timeout: 8000 }
    );
  };

  // Forward search address
  const handleSearchAddress = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsGeocoding(true);
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (res.data && res.data.length > 0) {
        const lat = parseFloat(res.data[0].lat);
        const lng = parseFloat(res.data[0].lon);
        setPosition([lat, lng]);
        const parts = res.data[0].display_name.split(',').slice(0, 3).join(', ');
        setAddress(parts);
        onChange({ lat, lng, addressLabel: parts });
      } else {
        alert('Address not found. Please click anywhere on the map to set location.');
      }
    } catch (err) {
      console.warn('Search geocoding error:', err);
    } finally {
      setIsGeocoding(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <form onSubmit={handleSearchAddress} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search street, neighborhood, or landmark..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-3 text-xs text-[#0F172A] rounded-[12px] border border-[#E2E8F0] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#EFF6FF] transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-[12px] transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] text-xs font-semibold rounded-[12px] transition-colors shrink-0 cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 text-[#1D4ED8]" />
          <span>Use My Location</span>
        </button>
      </div>

      {/* Interactive Map */}
      <div className="h-64 w-full rounded-[16px] overflow-hidden border border-[#E2E8F0] relative">
        <MapContainer
          center={position}
          zoom={15}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <UpdateView center={position} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler onLocationSelected={handleMapClick} />
          <Marker position={position} icon={pickerIcon} />
        </MapContainer>

        <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 backdrop-blur-xs p-2.5 rounded-[12px] border border-[#E2E8F0] text-xs flex items-center justify-between z-20 shadow-sm">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span className="font-semibold text-[#0F172A] truncate">
              {isGeocoding ? 'Detecting address...' : address || 'Click on map to drop pin'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#64748B] shrink-0 ml-2">
            [{position[0].toFixed(4)}, {position[1].toFixed(4)}]
          </span>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
