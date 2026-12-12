import { useCallback, useState } from 'react';
import { openLocationSettings, requestMapAccess, } from '../domain/location/requestMapAccess';
export function useMapAccess() {
    const [checking, setChecking] = useState(false);
    const [error, setError] = useState(null);
    /** Resolves true if the user may proceed to the map. */
    const requestAccess = useCallback(async () => {
        if (checking)
            return false;
        setChecking(true);
        setError(null);
        const result = await requestMapAccess();
        setError(result.message);
        setChecking(false);
        return result.granted;
    }, [checking]);
    return { checking, error, requestAccess, openSettings: openLocationSettings };
}
