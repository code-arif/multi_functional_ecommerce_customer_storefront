'use client';

import * as React from 'react';
import { MapPin, Check, Building, Globe } from 'lucide-react';
import { Modal } from '@/components/ui';
import {
  useDeliveryStore,
  POPULAR_LOCATIONS,
  DeliveryLocation,
} from '@/store/delivery-store';
import { notifyAlert } from '@/lib/sweetalert';

interface LocationSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationSelectorModal: React.FC<LocationSelectorModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { currentLocation, setLocation } = useDeliveryStore();

  const [selectedRegion, setSelectedRegion] = React.useState(
    currentLocation.region || POPULAR_LOCATIONS[0].region
  );
  const [selectedCity, setSelectedCity] = React.useState(
    currentLocation.city || POPULAR_LOCATIONS[0].cities[0].city
  );
  const [selectedArea, setSelectedArea] = React.useState(
    currentLocation.area || POPULAR_LOCATIONS[0].cities[0].areas[0]
  );

  // Sync state when opening
  React.useEffect(() => {
    if (isOpen) {
      setSelectedRegion(currentLocation.region);
      setSelectedCity(currentLocation.city);
      setSelectedArea(currentLocation.area);
    }
  }, [isOpen, currentLocation]);

  const currentRegionObj =
    POPULAR_LOCATIONS.find((r) => r.region === selectedRegion) || POPULAR_LOCATIONS[0];
  const currentCityObj =
    currentRegionObj.cities.find((c) => c.city === selectedCity) ||
    currentRegionObj.cities[0];

  const handleRegionChange = (newRegion: string) => {
    setSelectedRegion(newRegion);
    const regionObj = POPULAR_LOCATIONS.find((r) => r.region === newRegion);
    if (regionObj && regionObj.cities.length > 0) {
      setSelectedCity(regionObj.cities[0].city);
      if (regionObj.cities[0].areas.length > 0) {
        setSelectedArea(regionObj.cities[0].areas[0]);
      }
    }
  };

  const handleCityChange = (newCity: string) => {
    setSelectedCity(newCity);
    const cityObj = currentRegionObj.cities.find((c) => c.city === newCity);
    if (cityObj && cityObj.areas.length > 0) {
      setSelectedArea(cityObj.areas[0]);
    }
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedLocation: DeliveryLocation = {
      region: selectedRegion,
      city: selectedCity,
      area: selectedArea,
    };
    setLocation(updatedLocation);
    notifyAlert({
      title: 'Delivery Destination Updated',
      text: `Shipping estimates updated for ${selectedCity}, ${selectedArea}.`,
      icon: 'success',
      timer: 1800,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Select Delivery Destination"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSaveLocation} className="space-y-4 text-xs">
        <div className="p-3 bg-surface-gray border border-surface-border flex items-center gap-2.5 text-dark-light">
          <MapPin size={18} className="text-primary shrink-0" />
          <span>
            Select your delivery region to calculate accurate shipping fees, courier timelines, and cash-on-delivery availability.
          </span>
        </div>

        {/* 1. Region / Division */}
        <div>
          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
            Region / Division *
          </label>
          <select
            value={selectedRegion}
            onChange={(e) => handleRegionChange(e.target.value)}
            className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark font-medium"
          >
            {POPULAR_LOCATIONS.map((r) => (
              <option key={r.region} value={r.region}>
                {r.region}
              </option>
            ))}
          </select>
        </div>

        {/* 2. City / District */}
        <div>
          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
            City / District *
          </label>
          <select
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
            className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark font-medium"
          >
            {currentRegionObj.cities.map((c) => (
              <option key={c.city} value={c.city}>
                {c.city}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Area / Delivery Zone */}
        <div>
          <label className="block font-semibold uppercase text-[10px] text-dark-light mb-1">
            Area / Delivery Zone *
          </label>
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="w-full h-9 px-3 border border-surface-border focus:border-primary focus:outline-none bg-surface text-dark font-medium"
          >
            {currentCityObj.areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
          <button
            type="button"
            onClick={onClose}
            className="sqr-btn-outline py-2 px-4 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="sqr-btn py-2 px-5 text-xs flex items-center gap-1.5"
          >
            <Check size={14} />
            <span>Confirm Location</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
