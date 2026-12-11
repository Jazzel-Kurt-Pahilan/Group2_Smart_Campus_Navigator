
import { useLocalSearchParams, useRouter } from 'expo-router';
import { House } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchNavigationDataRequest } from '../actions/navigationActions';
import ErrorView from '../components/common/ErrorView';
import LoadingView from '../components/common/LoadingView';
import NavigationButton from '../components/common/NavigationButton';
import DistanceDisplay from '../components/location/DistanceDisplay';
import LocationCard from '../components/location/LocationCard';
import RealWorldMap from '../components/map/RealWorldMap';
import RouteSummary from '../components/map/RouteSummary';

import { colors, radius, spacing } from '../constants/campusTheme';
import { useDestinations } from '../hooks/useDestinations';
import { useUserLocation } from '../hooks/useUserLocation';

import { useAppDispatch, useAppSelector } from '../store/hooks';

import { UserLocation } from '../types';
import { GeoPoint } from '../types/navigation';

import { bearingDegrees, compassDirection } from '../utils/geo';
import { findGeoRoute } from '../utils/geoRouting';
import { getIssueContent } from '../utils/permissionMessages';

// Keep null to use the actual GPS location.
const DEBUG_FAKE_LOCATION: UserLocation | null = null;

const ARRIVAL_RADIUS_METERS = 20;

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const { state, reload } = useUserLocation();
  const [navigating, setNavigating] = useState(false);

  const dispatch = useAppDispatch();

  const { nodes, edges } = useAppSelector(
    (state) => state.navigation
  );

  const location: UserLocation | null =
    DEBUG_FAKE_LOCATION ??
    (state.status === 'ready' ? state.location : null);

  const {
    destinations,
    selected,
    selectDestination,
    loading: navigationLoading,
    error: navigationError,
  } = useDestinations(location, id ?? null);

  useEffect(() => {
    if (id) {
      setNavigating(false);
      selectDestination(id);
    }
  }, [id]);

  // GPS loading screen.
  if (!DEBUG_FAKE_LOCATION && state.status === 'loading') {
    return <LoadingView message="Getting your location..." />;
  }

  // GPS permission or location error.
  if (!DEBUG_FAKE_LOCATION && state.status === 'error') {
    const content = getIssueContent(state.issue);

    return (
      <ErrorView
        title={content.title}
        message={content.message}
        actionLabel={content.actionLabel}
        onAction={
          content.action === 'settings'
            ? () => Linking.openSettings()
            : reload
        }
        secondaryLabel="Back to home"
        onSecondary={() => router.replace('/')}
      />
    );
  }

  // Supabase campus data loading.
  if (navigationLoading && destinations.length === 0) {
    return (
      <LoadingView message="Loading campus navigation data..." />
    );
  }

  // Supabase campus data error with retry.
  if (navigationError && destinations.length === 0) {
    return (
      <ErrorView
        title="Unable to Load Campus Data"
        message={navigationError}
        actionLabel="Try Again"
        onAction={() => dispatch(fetchNavigationDataRequest())}
        secondaryLabel="Back to home"
        onSecondary={() => router.replace('/')}
      />
    );
  }

  const direction =
    location &&
    selected &&
    selected.latitude !== null &&
    selected.longitude !== null
      ? compassDirection(
          bearingDegrees(location, {
            latitude: selected.latitude,
            longitude: selected.longitude,
          })
        )
      : undefined;

  // GPS-based route calculation using the verified walkway graph.
  const route =
    navigating &&
    location &&
    selected &&
    nodes.length > 0 &&
    edges.length > 0
      ? findGeoRoute(location, selected.id, nodes, edges)
      : null;

  const routeCoordinates: GeoPoint[] =
    route?.coordinates ?? [];

  const noRouteFound =
    navigating && selected !== null && route === null;

  const arrived =
    selected?.distanceMeters !== null &&
    selected?.distanceMeters !== undefined &&
    selected.distanceMeters <= ARRIVAL_RADIUS_METERS;

  const handleSelect = (buildingId: string) => {
    setNavigating(false);
    selectDestination(buildingId);
  };

  const handleStart = () => {
    setNavigating(true);
  };

  return (
    <View style={styles.container}>
      <RealWorldMap
        destinations={destinations}
        walkwayNodes={nodes}
        walkwayEdges={edges}
        userLocation={location}
        selectedDestinationId={selected?.id ?? null}
        onDestinationPress={handleSelect}
        routeCoordinates={routeCoordinates}
      />

      {/* Home, List and Current Location */}
      <View
        style={[
          styles.topRow,
          { top: insets.top + spacing.sm },
        ]}
      >
        <View style={styles.leftControls}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.replace('/')}
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
          >
            <House
              size={22}
              color={colors.text}
              strokeWidth={2}
            />
            <Text style={styles.backText}>Home</Text>
          </Pressable>

          <NavigationButton
            label="List"
            onPress={() => router.push('/destinations')}
          />
        </View>

        <View style={styles.topCard}>
          {location ? (
            <LocationCard
              latitude={location.latitude}
              longitude={location.longitude}
              accuracy={location.accuracy}
            />
          ) : null}
        </View>
      </View>

      {/* Destination information */}
      <View
        style={[
          styles.bottomCard,
          { bottom: insets.bottom + spacing.md },
        ]}
      >
        {selected && navigating ? (
          <RouteSummary
            destinationName={selected.name}
            meters={route?.meters ?? null}
            minutes={route?.minutes ?? null}
            arrived={arrived}
            fallbackNote={
              noRouteFound
                ? 'No verified walkway route is available yet.'
                : undefined
            }
            onStop={() => setNavigating(false)}
          />
        ) : selected ? (
          <>
            <View style={styles.titleRow}>
              <Text style={styles.name}>
                Bldg. {selected.number}: {selected.name}
              </Text>
            </View>

            <DistanceDisplay
              meters={selected.distanceMeters}
              destinationName={selected.name}
              direction={direction}
            />

            <NavigationButton
              label="Start navigation"
              onPress={handleStart}
            />
          </>
        ) : (
          <Text style={styles.hint}>
            Tap a numbered pin, or open the list, to choose a building.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  topRow: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },

  leftControls: {
    width: 80,
    alignItems: 'stretch',
    gap: spacing.sm,
  },

  topCard: {
    flex: 1,
    minWidth: 0,
  },

  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.96)',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: radius.lg,
    elevation: 4,
  },

  backText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },

  bottomCard: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    elevation: 8,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  name: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },

  hint: {
    textAlign: 'center',
    color: colors.textMuted,
  },
});
