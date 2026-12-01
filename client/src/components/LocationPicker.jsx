import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Search, AlertTriangle } from 'lucide-react';
import axios from 'axios';

const isWithinMumbai = (lat, lng) =>
  lat >= 18.89 && lat <= 19.27 && lng >= 72.77 && lng <= 72.99;

// Distinct Uber-style location pin for picker
const pickerIcon = L.divIcon({
  className: 'custom-picker-pin',
  html: `
    <div style="
      background-color: #000000;
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2.5px solid #FFFFFF;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35);
    ">
      <div style="
        width: 10px;
        height: 10px;
        background-color: #276EF1;
        border-radius: 50%;
        transform: rotate(45deg);
      "></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 32]
});

const MapClickHandler = ({ onLocationSelected }) => {
  useMapEvents({
    click(e) {
      onLocationSelected(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
};

const UpdateView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, 14);
    }
  }, [center, map]);
  return null;
};

const LocationPicker = ({
  latitude = 19.076,
  longitude = 72.8777,
  addressLabel = 'Bandra West, Mumbai',
  onChange
}) => {
  const [position, setPosition] = useState([latitude, longitude]);
  const [address, setAddress] = useState(addressLabel);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [boundsError, setBoundsError] = useState('');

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

  const reverseGeocode = async (lat, lng) => {
    setIsGeocoding(true);
    setBoundsError(
      isWithinMumbai(lat, lng)
        ? ''
        : 'Selected point is outside the Mumbai service area (lat 18.89–19.27, lng 72.77–72.99). Please drop a pin inside Mumbai.'
    );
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

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setBoundsError('Geolocation is not supported by your browser.');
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
      () => {
        setIsGeocoding(false);
        setBoundsError('Could not retrieve current location. Click directly on the Mumbai map to place the pin.');
      },
      { timeout: 8000 }
    );
  };

  const handleSearchAddress = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsGeocoding(true);
    setBoundsError('');
    try {
      const q = searchQuery.toLowerCase().includes('mumbai')
        ? searchQuery
        : `${searchQuery}, Mumbai`;
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (res.data && res.data.length > 0) {
        const lat = parseFloat(res.data[0].lat);
        const lng = parseFloat(res.data[0].lon);
        setPosition([lat, lng]);
        const parts = res.data[0].display_name.split(',').slice(0, 3).join(', ');
        setAddress(parts);
        if (!isWithinMumbai(lat, lng)) {
          setBoundsError('Search result is outside the Mumbai service area. Please select a Mumbai location.');
        }
        onChange({ lat, lng, addressLabel: parts });
      } else {
        setBoundsError('Location not found. Click anywhere on the Mumbai map to place your pin.');
      }
    } catch {
      setBoundsError('Geocoding unavailable right now. Click the map to drop your pin.');
    } finally {
      setIsGeocoding(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <form onSubmit={handleSearchAddress} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#545454] absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search street, area, or landmark in Mumbai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-3 text-xs text-[#000000] dark:text-[#FFFFFF] rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] bg-white dark:bg-[#1C1C1C] focus:outline-none focus:border-[#000000]"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-4 bg-[#000000] hover:bg-[#1F1F1F] text-white text-xs font-semibold rounded-[8px] transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="flex items-center justify-center gap-1.5 h-10 px-3.5 bg-[#F3F3F3] hover:bg-[#E2E2E2] text-[#000000] border border-[#E2E2E2] text-xs font-semibold rounded-[8px] transition-colors shrink-0 cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 text-[#000000]" />
          <span>Use my current location</span>
        </button>
      </div>

      {boundsError && (
        <div className="p-3 rounded-[8px] bg-[#FFF3D6] text-[#B76E00] text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{boundsError}</span>
        </div>
      )}

      <div className="h-72 w-full rounded-[12px] overflow-hidden border border-[#E2E2E2] dark:border-[#262626] relative">
        <MapContainer
          center={position}
          zoom={13}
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

        <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 dark:bg-[#141414]/95 p-2.5 rounded-[8px] border border-[#E2E2E2] dark:border-[#262626] text-xs flex items-center justify-between z-[400] shadow-sm">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-4 h-4 text-[#000000] dark:text-[#FFFFFF] shrink-0" />
            <span className="font-semibold text-[#000000] dark:text-[#FFFFFF] truncate">
              {isGeocoding ? 'Detecting address...' : address || 'Click on map to drop pin'}
            </span>
          </div>
          <span className="font-mono text-xs text-[#545454] shrink-0 ml-2">
            [{position[0].toFixed(4)}, {position[1].toFixed(4)}]
          </span>
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
