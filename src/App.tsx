import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import Dashboard from '@/pages/Dashboard';
import Queue from '@/pages/Queue';
import CallNumber from '@/pages/CallNumber';
import ChargingPiles from '@/pages/ChargingPiles';
import BillingConfig from '@/pages/BillingConfig';
import Invoices from '@/pages/Invoices';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950">
        <Navigation />
        <main className="max-w-7xl mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/queue" element={<Queue />} />
            <Route path="/call-number" element={<CallNumber />} />
            <Route path="/charging-piles" element={<ChargingPiles />} />
            <Route path="/billing-config" element={<BillingConfig />} />
            <Route path="/invoices" element={<Invoices />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
