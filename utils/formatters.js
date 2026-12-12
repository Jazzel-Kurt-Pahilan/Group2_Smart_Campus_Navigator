// BUSINESS LAYER: turns numbers into text for display.
export function formatDistance(meters) {
    if (meters < 1000)
        return `${Math.round(meters)} meters`;
    return `${(meters / 1000).toFixed(1)} km`;
}
export function formatCoordinate(value) {
    return value.toFixed(5);
}
