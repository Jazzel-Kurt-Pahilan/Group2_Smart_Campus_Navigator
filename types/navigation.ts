
export type GeoPoint = {
  latitude: number;
  longitude: number;
};

export type WalkwayNode = GeoPoint & {
  id: string;
  destinationId?: string;
};

export type WalkwayEdge = {
  from: string;
  to: string;
};

export type GeoNavigationRoute = {
  coordinates: GeoPoint[];
  meters: number;
  minutes: number;
};
