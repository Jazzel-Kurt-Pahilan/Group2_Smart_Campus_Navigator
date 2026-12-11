
import { useMemo, useState } from 'react';

import { useAppSelector } from '../store/hooks';
import {
  Coordinates,
  Destination,
  DestinationWithDistance,
} from '../types';
import { distanceMeters } from '../utils/geo';

export function useDestinations(
  userLocation: Coordinates | null,
  initialSelectedId: string | null = null
) {
  const [selectedId, setSelectedId] =
    useState<string | null>(initialSelectedId);

  // Get building data and request status from Redux.
  const { buildings, loading, error } = useAppSelector(
    (state) => state.navigation
  );

  // Convert Supabase building records into the app's Destination type.
  const sourceDestinations: Destination[] = useMemo(
    () =>
      buildings.map((building) => ({
        id: building.id,
        number: building.building_number,
        name: building.name,
        latitude: building.latitude,
        longitude: building.longitude,
        coordinateSource:
          building.coordinate_source === 'satellite'
            ? 'satellite'
            : 'pending',
        verificationStatus:
          building.verification_status === 'preliminary'
            ? 'preliminary'
            : 'pending',
      })),
    [buildings]
  );

  // Calculate distance from the user's current GPS location.
  const destinations: DestinationWithDistance[] = useMemo(
    () =>
      sourceDestinations.map((destination) => ({
        ...destination,
        distanceMeters:
          userLocation !== null &&
          destination.latitude !== null &&
          destination.longitude !== null
            ? distanceMeters(userLocation, {
                latitude: destination.latitude,
                longitude: destination.longitude,
              })
            : null,
      })),
    [sourceDestinations, userLocation]
  );

  const selected =
    destinations.find(
      (destination) => destination.id === selectedId
    ) ?? null;

  return {
    destinations,
    selected,
    selectDestination: setSelectedId,
    loading,
    error,
  };
}
