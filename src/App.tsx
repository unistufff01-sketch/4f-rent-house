import { useState } from 'react';

import { User } from './types';
import { Login } from './components/Login';
import { OwnerDashboard } from './components/OwnerDashboard';
import { ManagerDashboard } from './components/ManagerDashboard';
import { TenantDashboard } from './components/TenantDashboard';
import { VendorDashboard } from './components/VendorDashboard';
import { LogOut, BookOpen, Database } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showDeploymentGuide, setShowDeploymentGuide] = useState(false);

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Main Navigation Header */}
      <nav className="bg-slate-900 text-white shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">4F</span>
            </div>
            <div>
              <span className="text-lg font-black text-white">4F Kiraya Ghar</span>
              <p className="text-xs text-slate-400 -mt-0.5">By Ifthikhar Uddin Farooqui</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Guide Button for instructions */}
            <button
              onClick={() => setShowDeploymentGuide(!showDeploymentGuide)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 font-semibold px-3 py-2 rounded-xl text-xs md:text-sm cursor-pointer transition-colors border border-slate-700"
            >
              <BookOpen className="w-4 h-4" />
              <span>Rules & Setup Guide</span>
            </button>

            {currentUser && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 font-semibold px-3 py-2 rounded-xl text-xs md:text-sm cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Deployment Guide & Readme Content Pane */}
      {showDeploymentGuide && (
        <div className="max-w-7xl mx-auto p-4">
          <div className="bg-white border-2 border-indigo-100 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-600" />
                <span>4F Rent House - Setup Guide</span>
              </h2>
              <button
                onClick={() => setShowDeploymentGuide(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                Band karein
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-700 leading-relaxed">
              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 border-b pb-1 text-base">Step 1: Supabase DB Migrations (SQL)</h3>
                <p>Niche di gayi SQL commands ko Supabase SQL Editor me paste kar ke run karein taake databases ban saken:</p>
                <pre className="bg-slate-900 text-cyan-300 p-4 rounded-xl text-xs overflow-x-auto select-all max-h-60">
{`-- Properties
CREATE TABLE properties (
  id UUID PRIMARY KEY,
  owner_id UUID,
  name TEXT,
  address TEXT,
  base_rent DECIMAL,
  currency TEXT DEFAULT 'PKR',
  logo_url TEXT,
  primary_color TEXT DEFAULT '#3B82F6',
  payment_mode TEXT DEFAULT 'manual_photo',
  auto_increment BOOLEAN DEFAULT true,
  ai_damage BOOLEAN DEFAULT false,
  legal_notice BOOLEAN DEFAULT false,
  vendor_marketplace BOOLEAN DEFAULT false,
  whatsapp_bot BOOLEAN DEFAULT false,
  owner_jazzcash TEXT,
  owner_easypaisa TEXT,
  owner_bank_details TEXT,
  created_at TIMESTAMP
);

-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT,
  phone TEXT,
  cnic TEXT UNIQUE,
  role TEXT,
  full_name TEXT,
  hashed_pin TEXT,
  property_id UUID
);

-- Ledger / Payments
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  tenant_id UUID,
  property_id UUID,
  amount DECIMAL,
  month DATE,
  status TEXT,
  payment_method TEXT,
  proof_photo_url TEXT,
  approved_by UUID,
  approved_at TIMESTAMP,
  receipt_pdf_url TEXT
);`}
                </pre>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-slate-900 border-b pb-1 text-base">Step 2: Environment Variables (.env.local)</h3>
                <p>Naya `.env.local` file project ki root me banayein aur Supabase Project settings se parameters copy karein:</p>
                <pre className="bg-slate-900 text-emerald-400 p-4 rounded-xl text-xs select-all">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here`}
                </pre>
                <p className="pt-2"><strong>Tip:</strong> System me pehle se hi complete LocalStorage integration mojood hai, to aap direct client use karke test kar sakte hain baghair Supabase connectivity ke bhi.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Conditional Rendering of Dashboard vs. Login */}
      <div>
        {!currentUser ? (
          <Login onLoginSuccess={setCurrentUser} />
        ) : currentUser.role === 'owner' ? (
          <OwnerDashboard owner={currentUser} />
        ) : currentUser.role === 'manager' ? (
          <ManagerDashboard manager={currentUser} />
        ) : currentUser.role === 'tenant' ? (
          <TenantDashboard tenant={currentUser} />
        ) : (
          <VendorDashboard vendor={currentUser} />
        )}
      </div>
    </div>
  );
}
