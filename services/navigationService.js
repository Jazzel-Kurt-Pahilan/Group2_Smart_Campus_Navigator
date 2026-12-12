import axios from 'axios';
// Supabase connection settings from .env
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Supabase environment variables are missing. Check your .env file.');
}
// Axios connection to Supabase REST API
const supabaseApi = axios.create({
    baseURL: `${SUPABASE_URL}/rest/v1`,
    headers: {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
    },
});
// Fetch all records, including pages beyond Supabase's default limit.
async function fetchAll(table, select, order) {
    const results = [];
    const pageSize = 1000;
    let offset = 0;
    while (true) {
        const response = await supabaseApi.get(`/${table}`, {
            params: { select, order },
            headers: {
                'Range-Unit': 'items',
                Range: `${offset}-${offset + pageSize - 1}`,
            },
        });
        results.push(...response.data);
        if (response.data.length < pageSize) {
            break;
        }
        offset += pageSize;
    }
    return results;
}
// Fetch campus buildings
export async function fetchBuildings() {
    return fetchAll('buildings', 'id,building_number,name,latitude,longitude,description,coordinate_source,verification_status', 'building_number.asc');
}
// Fetch walkway nodes and convert Supabase naming to app naming
export async function fetchWalkwayNodes() {
    const records = await fetchAll('walkway_nodes', 'id,latitude,longitude,destination_id', 'id.asc');
    return records.map((node) => ({
        id: node.id,
        latitude: node.latitude,
        longitude: node.longitude,
        destinationId: node.destination_id ?? undefined,
    }));
}
// Fetch walkway edges and convert Supabase naming to app naming
export async function fetchWalkwayEdges() {
    const records = await fetchAll('walkway_edges', 'from_node,to_node', 'id.asc');
    return records.map((edge) => ({
        from: edge.from_node,
        to: edge.to_node,
    }));
}
