import { MapContainer, TileLayer, Polyline, Popup } from 'react-leaflet';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

const MOCK_KATHMANDU_CENTER: [number, number] = [27.7172, 85.3240];

const fetchSegments = async () => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/segments`);
  if (!res.ok) throw new Error('Failed to fetch segments');
  return res.json();
};

const getScoreColor = (score: number) => {
  if (score >= 80) return '#22c55e'; // Green
  if (score >= 50) return '#eab308'; // Yellow
  return '#ef4444'; // Red
};

export function MapView() {
  const { data: segments, isLoading, error } = useQuery<any[]>({
    queryKey: ['segments'],
    queryFn: fetchSegments
  });

  return (
    <div className="map-container relative">
      {isLoading && <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-[1000]"><div className="animate-spin text-primary font-bold">Loading...</div></div>}
      {error && <div className="absolute bottom-4 left-4 right-4 bg-red-100 text-red-700 p-3 rounded shadow z-[1000]">Failed to load segments. Is the API running?</div>}

      <MapContainer 
        center={MOCK_KATHMANDU_CENTER} 
        zoom={14} 
        scrollWheelZoom={true} 
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {segments?.map((segment: any) => (
          <Polyline 
            key={segment._id}
            positions={segment.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]])}
            color={getScoreColor(segment.score)}
            weight={6}
            opacity={0.8}
            eventHandlers={{
                mouseover: (e: any) => {
                    const layer = e.target;
                    layer.setStyle({
                        weight: 8,
                        opacity: 1
                    });
                },
                mouseout: (e: any) => {
                    const layer = e.target;
                    layer.setStyle({
                        weight: 6,
                        opacity: 0.8
                    });
                }
            }}
          >
            <Popup>
              <div className="p-1 space-y-2 min-w-[200px]">
                <h3 className="font-bold text-lg">{segment.name || segment.street || 'Unnamed Segment'}</h3>
                <div>
                  <span className="font-semibold text-gray-700">Score:</span> 
                  <span className="font-bold ml-1" style={{ color: getScoreColor(segment.score) }}>{segment.score}/100</span>
                </div>
                {segment.municipality && <p className="text-sm text-gray-600">{segment.municipality}</p>}
                <Link to={`/segments/${segment._id}`} className="block text-center mt-2 bg-primary text-white text-sm py-1.5 rounded hover:bg-primary/90">
                  View Details
                </Link>
              </div>
            </Popup>
          </Polyline>
        ))}
      </MapContainer>
    </div>
  );
}
