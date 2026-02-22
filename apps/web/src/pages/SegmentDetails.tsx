import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

const fetchSegment = async (id: string) => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/segments/${id}`);
  if (!res.ok) throw new Error('Failed to fetch segment details');
  return res.json();
};

export function SegmentDetails() {
  const { id } = useParams<{ id: string }>();
  
  const { data: segment, isLoading } = useQuery<any>({
    queryKey: ['segment', id],
    queryFn: () => fetchSegment(id!)
  });

  if (isLoading) return <div className="p-8 text-center">Loading Data...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold">{segment?.name || segment?.street || 'Segment Details'}</h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 shadow-sm border rounded-lg">
           <h3 className="text-xl font-semibold mb-4 text-gray-800">Overall Score</h3>
           <div className="text-5xl font-black text-primary">
             {segment?.score} <span className="text-xl text-gray-500 font-normal">/ 100</span>
           </div>
           
           <h4 className="font-semibold text-gray-700 mt-6 mb-2">Sub Scores</h4>
           <ul className="space-y-2 text-sm text-gray-600">
               <li className="flex justify-between border-b pb-1"><span>Accessibility:</span> <span>{segment?.subScores?.accessibility}</span></li>
               <li className="flex justify-between border-b pb-1"><span>Safety:</span> <span>{segment?.subScores?.safety}</span></li>
               <li className="flex justify-between border-b pb-1"><span>Continuity:</span> <span>{segment?.subScores?.continuity}</span></li>
               <li className="flex justify-between border-b pb-1"><span>Cleanliness:</span> <span>{segment?.subScores?.cleanliness}</span></li>
           </ul>
        </div>
        
        <div className="bg-white p-6 shadow-sm border rounded-lg text-sm text-gray-700 space-y-3">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Metadata</h3>
          <p><strong>Reports Approved:</strong> {segment?.stats?.reportCountApproved}</p>
          <p><strong>Municipality:</strong> {segment?.municipality || 'N/A'}</p>
          <p><strong>Report Date:</strong> {new Date(segment?.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
}
