// DATA LAYER: Centralized GPS permission access.
import * as Location from 'expo-location';
import { Linking } from 'react-native';
// Check the current foreground location permission.
export async function checkLocationPermission() {
    const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();
    return {
        status: status,
        canAskAgain,
    };
}
// Request permission from the user.
export async function requestLocationPermission() {
    const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    return {
        status: status,
        canAskAgain,
    };
}
// Only request permission when the system allows another prompt.
export async function ensureLocationPermission() {
    const current = await checkLocationPermission();
    if (current.status === 'granted') {
        return current;
    }
    if (!current.canAskAgain) {
        return current;
    }
    return requestLocationPermission();
}
// Open the device settings for manually enabling permission.
export async function openLocationSettings() {
    await Linking.openSettings();
}
