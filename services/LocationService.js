// DATA LAYER: reads the device GPS through expo-location.
import * as Location from 'expo-location';
// Checks whether the phone's location service is enabled.
export async function isLocationServicesEnabled() {
    return Location.hasServicesEnabledAsync();
}
// Gets the initial GPS reading.
export async function getCurrentUserLocation(timeoutMs = 20000) {
    const position = await Promise.race([
        Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Location timeout')), timeoutMs)),
    ]);
    return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
    };
}
// Tracks the user's live GPS position.
export async function watchUserLocation(onUpdate) {
    return Location.watchPositionAsync({
        accuracy: Location.Accuracy.High,
        distanceInterval: 3,
        timeInterval: 2000,
    }, (position) => {
        onUpdate({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
        });
    });
}
