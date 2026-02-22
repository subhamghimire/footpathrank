import { Link } from 'react-router-dom';
import { MapPin, Navigation, TrendingUp } from 'lucide-react';

export function Home() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <section className="text-center space-y-4 py-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-primary">
          Rank Nepal's Footpaths
        </h1>
        <p className="text-lg text-secondary/80 max-w-2xl mx-auto">
          Help map and score the walkability, accessibility, and safety of sidewalks across Kathmandu and beyond.
        </p>
        <div className="flex gap-4 justify-center mt-6">
          <Link to="/map" className="bg-primary text-white px-6 py-3 rounded-md font-medium hover:bg-primary/90 transition-colors flex items-center gap-2">
            <MapPin size={20} /> View Map
          </Link>
          <Link to="/report/new" className="bg-accent text-white px-6 py-3 rounded-md font-medium hover:bg-accent/90 transition-colors flex items-center gap-2">
            <Navigation size={20} /> Add Report
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6 pt-8 border-t">
        <div className="bg-white p-6 rounded-lg shadow-sm border space-y-3 outline outline-1 outline-gray-100">
          <div className="w-12 h-12 bg-blue-100 text-primary rounded-full flex items-center justify-center">
            <MapPin size={24} />
          </div>
          <h3 className="font-semibold text-lg">Pin Location</h3>
          <p className="text-sm text-secondary/70">Select a footpath segment on the map or draw a new one.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border space-y-3 outline outline-1 outline-gray-100">
          <div className="w-12 h-12 bg-amber-100 text-accent rounded-full flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
          <h3 className="font-semibold text-lg">Rate Experience</h3>
          <p className="text-sm text-secondary/70">Evaluate accessibility, continuity, safety, and cleanliness.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border space-y-3 outline outline-1 outline-gray-100">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <Navigation size={24} />
          </div>
          <h3 className="font-semibold text-lg">Improve Walkability</h3>
          <p className="text-sm text-secondary/70">Data is analyzed to provide municipal insights and drive change.</p>
        </div>
      </section>
    </div>
  );
}
