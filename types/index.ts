// Shared types used across layers.
export type Coordinates = {
  latitude: number;
  longitude: number;
};


export type Destination = {
  id: string;
  number: number;
  name: string;

  // Geographic coordinates. Null means not yet collected.
  latitude: number | null;
  longitude: number | null;


  // Coordinate verification information.
  coordinateSource: 'satellite' | 'pending';
  verificationStatus: 'preliminary' | 'pending';
};


export type DestinationWithDistance = Destination & {
  distanceMeters: number | null; // null when the user's location is unknown
};



export type UserLocation = Coordinates & {
  accuracy: number | null;
};

// Why location could not be used. Drives which message the user sees.
export type LocationIssue = 'denied' | 'blocked' | 'servicesOff' | 'unavailable';