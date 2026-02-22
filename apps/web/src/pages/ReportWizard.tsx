import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { reportSchema, type ReportInput } from '@footpathrank/shared';

const fetchSegments = async () => {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/segments`);
  if (!res.ok) throw new Error('Failed to fetch segments');
  return res.json();
};

export function ReportWizard() {
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState('');
  
  const { data: segments, isLoading: segmentsLoading } = useQuery<any[]>({
    queryKey: ['segments'],
    queryFn: fetchSegments
  });

  const { register, handleSubmit, formState: { errors } } = useForm<ReportInput>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      widthScore: 3, surfaceScore: 3, slopeScore: 3, obstructionLevel: 0,
      curbRamp: true, tactile: false, lightingScore: 3, crossingSafetyScore: 3,
      continuityScore: 3, encroachment: false, cleanlinessScore: 3, drainageHazard: 0,
      photos: [],
      location: { type: 'Point', coordinates: [85.3240, 27.7172] } // Default KTM
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: ReportInput) => {
      // 1. Quick Auth login as user@demo.com for MVP demo
      const loginRes = await fetch(`${import.meta.env.VITE_API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'user@demo.com', password: 'password' })
      });
      if (!loginRes.ok) throw new Error('Failed to auto-login as demo user');
      const authData = await loginRes.json();
      
      // 2. Submit Report
      const reportRes = await fetch(`${import.meta.env.VITE_API_URL}/segments/${data.segmentId}/reports`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authData.accessToken}`
        },
        body: JSON.stringify(data)
      });
      if (!reportRes.ok) {
          const errData = await reportRes.json();
          throw new Error(errData.error || 'Failed to submit report');
      }
      return reportRes.json();
    },
    onSuccess: () => {
      navigate('/map');
    },
    onError: (err: any) => {
      setSubmitError(err.message);
    }
  });

  const onSubmit = (data: ReportInput) => {
    mutation.mutate(data);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6 pb-20">
      <h2 className="text-2xl font-bold">Add a Footpath Report</h2>
      
      {submitError && <div className="bg-red-100 text-red-700 p-3 rounded">{submitError}</div>}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Segment Selection */}
        <div className="space-y-2 border p-4 rounded-md bg-white">
          <label className="block font-semibold">Select Footpath Segment</label>
          {segmentsLoading ? <p>Loading segments...</p> : (
            <select {...register('segmentId')} className="w-full p-2 border rounded">
              <option value="">-- Choose Segment --</option>
              {segments?.map(s => (
                <option key={s._id} value={s._id}>{s.name || s.street} ({s.municipality})</option>
              ))}
            </select>
          )}
          {errors.segmentId && <p className="text-red-500 text-sm">{errors.segmentId.message}</p>}
        </div>

        {/* Accessibility block */}
        <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
            <h3 className="font-semibold text-lg border-b pb-2">Accessibility Ratings (0-5)</h3>
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm">Width Score</label>
                 <input type="number" {...register('widthScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Surface Score</label>
                 <input type="number" {...register('surfaceScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Slope Score</label>
                 <input type="number" {...register('slopeScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Obstruction Level</label>
                 <input type="number" {...register('obstructionLevel', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
            </div>
            <div className="flex gap-4 items-center">
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register('curbRamp')} /> Has Curb Ramp
                </label>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register('tactile')} /> Has Tactile Paving
                </label>
            </div>
        </div>

        {/* Safety block */}
        <div className="space-y-4 border p-4 rounded-md bg-white shadow-sm">
            <h3 className="font-semibold text-lg border-b pb-2">Safety & Continuity</h3>
            <div className="grid grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm">Lighting Score</label>
                 <input type="number" {...register('lightingScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Crossing Safety</label>
                 <input type="number" {...register('crossingSafetyScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Continuity Score</label>
                 <input type="number" {...register('continuityScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Cleanliness Score</label>
                 <input type="number" {...register('cleanlinessScore', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
               <div>
                 <label className="block text-sm">Drainage Hazard</label>
                 <input type="number" {...register('drainageHazard', { valueAsNumber: true })} className="w-full border p-2 rounded" />
               </div>
            </div>
            <div className="flex gap-4 items-center">
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register('encroachment')} /> Has Encroachment
                </label>
            </div>
        </div>

        <button 
           type="submit" 
           disabled={mutation.isPending}
           className="w-full bg-primary text-white py-3 rounded-md font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {mutation.isPending ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </div>
  );
}
