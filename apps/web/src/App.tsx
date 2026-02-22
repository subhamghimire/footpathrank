import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Home } from './pages/Home';
import { MapView } from './pages/MapView';
import { ReportWizard } from './pages/ReportWizard';
import { SegmentDetails } from './pages/SegmentDetails';

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <header className="h-16 bg-primary text-white flex items-center justify-between px-4 shadow-md z-50">
          <Link to="/" className="text-xl font-bold tracking-tight">
            Footpath Ranker
          </Link>
          <nav className="flex gap-4 font-medium text-sm">
            <Link to="/map" className="hover:text-accent transition-colors">Map</Link>
            <Link to="/report/new" className="hover:text-accent transition-colors">Report</Link>
          </nav>
        </header>

        <main className="flex-1 overflow-hidden relative">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/report/new" element={<ReportWizard />} />
            <Route path="/segments/:id" element={<SegmentDetails />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
