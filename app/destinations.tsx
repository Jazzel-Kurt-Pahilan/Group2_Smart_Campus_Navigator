
import DestinationCard from '@/components/destinations/DestinationCard';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text
} from 'react-native';

import { useAppSelector } from '../store/hooks';

export default function DestinationsScreen() {
  const router = useRouter();

  const { buildings, loading, error } = useAppSelector(
    (state) => state.navigation
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Pressable
        style={styles.backButton}
        onPress={() => router.replace('/map')}
        accessibilityRole="button"
        accessibilityLabel="Back to Map"
      >
        <ArrowLeft size={20} color="#1E293B" />
        <Text style={styles.backText}>Back to Map</Text>
      </Pressable>

      <Text style={styles.title}>Campus Destinations</Text>

      {loading && buildings.length === 0 ? (
        <ActivityIndicator size="large" color="#285CCC" />
      ) : error ? (
        <Text style={styles.message}>
          Unable to load campus destinations: {error}
        </Text>
      ) : buildings.length === 0 ? (
        <Text style={styles.message}>
          No campus destinations are available.
        </Text>
      ) : (
        buildings.map((item) => (
          <DestinationCard
            key={item.id}
            name={item.name}
            number={String(item.building_number)}
            onPress={() => {
              router.navigate({
                pathname: '/map',
                params: { id: item.id },
              });
            }}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  content: {
    padding: 20,
    paddingBottom: 50,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingVertical: 10,
    marginBottom: 20,
  },

  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#0F172A',
  },

  message: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
});
