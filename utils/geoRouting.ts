
import {
  GeoNavigationRoute,
  GeoPoint,
  WalkwayEdge,
  WalkwayNode,
} from '../types/navigation';

const EARTH_RADIUS_METERS = 6371000;
const WALKING_METERS_PER_MINUTE = 80;

// Calculates the real-world distance between two GPS coordinates.
export function distanceBetweenPoints(
  a: GeoPoint,
  b: GeoPoint
): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);
  const latDifference = toRadians(b.latitude - a.latitude);
  const lonDifference = toRadians(b.longitude - a.longitude);

  const haversine =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(lonDifference / 2) ** 2;

  return (
    2 *
    EARTH_RADIUS_METERS *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

// Finds the closest walkway node to a GPS location.
export function findNearestWalkwayNode(
  point: GeoPoint,
  nodes: WalkwayNode[]
): WalkwayNode | null {
  if (nodes.length === 0) return null;

  return nodes.reduce((nearest, current) =>
    distanceBetweenPoints(point, current) <
    distanceBetweenPoints(point, nearest)
      ? current
      : nearest
  );
}

export function findGeoRoute(
  userLocation: GeoPoint,
  destinationId: string,
  nodes: WalkwayNode[],
  edges: WalkwayEdge[]
): GeoNavigationRoute | null {
  if (nodes.length === 0) return null;

  const normalizedDestinationId = destinationId.trim().toLowerCase();

  // A building can have multiple entrance nodes.
  const targets = nodes.filter(
    (node) =>
      node.destinationId?.toLowerCase() === normalizedDestinationId
  );

  if (targets.length === 0) return null;

  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  const start = findNearestWalkwayNode(userLocation, nodes);

  if (!start) return null;

  // Include the GPS-to-walkway connection in the total distance.
  const gpsToStartMeters = distanceBetweenPoints(userLocation, start);

  // Build an adjacency list for faster neighbor lookup.
  const adjacency = new Map<string, string[]>();

  for (const node of nodes) {
    adjacency.set(node.id, []);
  }

  for (const edge of edges) {
    if (!nodeMap.has(edge.from) || !nodeMap.has(edge.to)) continue;

    adjacency.get(edge.from)?.push(edge.to);
    adjacency.get(edge.to)?.push(edge.from);
  }

  const targetIds = new Set(targets.map((target) => target.id));

  const distances = new Map<string, number>();
  const previous = new Map<string, string | null>();
  const unvisited = new Set<string>();

  for (const node of nodes) {
    distances.set(node.id, Infinity);
    previous.set(node.id, null);
    unvisited.add(node.id);
  }

  distances.set(start.id, 0);

  let nearestTargetId: string | null = null;

  while (unvisited.size > 0) {
    let currentId: string | null = null;
    let smallestDistance = Infinity;

    for (const id of unvisited) {
      const distance = distances.get(id) ?? Infinity;

      if (distance < smallestDistance) {
        smallestDistance = distance;
        currentId = id;
      }
    }

    if (currentId === null || smallestDistance === Infinity) break;

    // Dijkstra has reached the closest reachable building entrance.
    if (targetIds.has(currentId)) {
      nearestTargetId = currentId;
      break;
    }

    unvisited.delete(currentId);

    const currentNode = nodeMap.get(currentId);

    if (!currentNode) continue;

    for (const neighborId of adjacency.get(currentId) ?? []) {
      if (!unvisited.has(neighborId)) continue;

      const neighborNode = nodeMap.get(neighborId);

      if (!neighborNode) continue;

      const edgeDistance = distanceBetweenPoints(
        currentNode,
        neighborNode
      );

      const alternativeDistance = smallestDistance + edgeDistance;

      if (
        alternativeDistance <
        (distances.get(neighborId) ?? Infinity)
      ) {
        distances.set(neighborId, alternativeDistance);
        previous.set(neighborId, currentId);
      }
    }
  }

  if (!nearestTargetId) return null;

  const walkwayMeters = distances.get(nearestTargetId) ?? Infinity;

  if (!Number.isFinite(walkwayMeters)) return null;

  // Total distance includes both the GPS connection and walkway route.
  const totalMeters = gpsToStartMeters + walkwayMeters;

  // Reconstruct the shortest route.
  const pathIds: string[] = [];
  let currentId: string | null = nearestTargetId;

  while (currentId !== null) {
    pathIds.unshift(currentId);
    currentId = previous.get(currentId) ?? null;
  }

  if (pathIds[0] !== start.id) return null;

  const routeNodes = pathIds
    .map((id) => nodeMap.get(id))
    .filter((node): node is WalkwayNode => node !== undefined);

  const coordinates: GeoPoint[] = [
    userLocation,
    ...routeNodes.map((node) => ({
      latitude: node.latitude,
      longitude: node.longitude,
    })),
  ];

  return {
    coordinates,
    meters: Math.round(totalMeters),
    minutes: Math.max(
      1,
      Math.round(totalMeters / WALKING_METERS_PER_MINUTE)
    ),
  };
}
