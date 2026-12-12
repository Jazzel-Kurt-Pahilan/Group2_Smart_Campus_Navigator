import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
export default function RealWorldMap({ destinations, walkwayNodes, walkwayEdges, userLocation, selectedDestinationId, onDestinationPress, routeCoordinates = [], }) {
    // Find the GPS coordinates of each walkway node.
    const nodeById = new Map(walkwayNodes.map((node) => [node.id, node]));
    return (<View style={styles.container}>
      <MapView style={styles.map} initialRegion={{
            latitude: 8.4860,
            longitude: 124.6565,
            latitudeDelta: 0.004,
            longitudeDelta: 0.004,
        }} mapType="satellite" showsCompass showsScale showsBuildings toolbarEnabled={false}>
        {/* Walkways loaded from Supabase */}
        {walkwayEdges.map((edge, index) => {
            const start = nodeById.get(edge.from);
            const end = nodeById.get(edge.to);
            if (!start || !end)
                return null;
            return (<Polyline key={`walkway-${index}`} coordinates={[
                    {
                        latitude: start.latitude,
                        longitude: start.longitude,
                    },
                    {
                        latitude: end.latitude,
                        longitude: end.longitude,
                    },
                ]} strokeColor="#16a34a" strokeWidth={4} lineCap="round" lineJoin="round"/>);
        })}

        {/* Campus building markers */}
        {destinations
            .filter((destination) => destination.latitude !== null &&
            destination.longitude !== null)
            .map((destination) => (<Marker key={destination.id} coordinate={{
                latitude: destination.latitude,
                longitude: destination.longitude,
            }} title={`Building ${destination.number}: ${destination.name}`} pinColor={selectedDestinationId === destination.id
                ? '#285ccc'
                : '#e67e22'} onPress={() => onDestinationPress(destination.id)}/>))}

        {/* Current GPS location */}
        {userLocation && (<Marker coordinate={{
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
            }} title="Your current location" description={`GPS accuracy: ${userLocation.accuracy ?? 'Unknown'} meters`} pinColor="#2563eb" zIndex={1000}/>)}

        {/* Calculated navigation route */}
        {routeCoordinates.length > 1 && (<Polyline coordinates={routeCoordinates} strokeColor="#285ccc" strokeWidth={6} lineCap="round" lineJoin="round" zIndex={10}/>)}
      </MapView>
    </View>);
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    map: {
        ...StyleSheet.absoluteFill,
    },
});
