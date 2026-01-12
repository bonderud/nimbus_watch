import { FilterDefinition, LocationFilterConfig } from '@nimbus-watch/shared';
import { useState } from 'react';

interface LocationFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

interface LocationValue {
  address?: string;
  lat?: number;
  lng?: number;
  radius?: number;
}

export function LocationFilter({ filter, value, onChange }: LocationFilterProps) {
  const config = filter.config as LocationFilterConfig;
  const locationValue = (value as LocationValue) || { radius: config.defaultRadius };
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  const handleAddressChange = (address: string) => {
    onChange({ ...locationValue, address });
  };

  const handleRadiusChange = (radius: string) => {
    onChange({ ...locationValue, radius: Number(radius) });
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onChange({
            ...locationValue,
            address: 'Current Location',
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setUseCurrentLocation(true);
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={locationValue.address || ''}
          onChange={(e) => handleAddressChange(e.target.value)}
          placeholder="Enter city, zip, or address"
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm hover:bg-accent"
          title="Use current location"
        >
          📍
        </button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Within:</span>
        <select
          value={locationValue.radius || config.defaultRadius}
          onChange={(e) => handleRadiusChange(e.target.value)}
          className="rounded-md border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {(config.radiusOptions || [5, 10, 25, 50]).map((radius) => (
            <option key={radius} value={radius}>
              {radius} {config.radiusUnit}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
