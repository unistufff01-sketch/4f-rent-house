import React, { useState } from 'react';
import { db } from '../db';
import { User, Ticket } from '../types';
import { CheckCircle } from 'lucide-react';

interface VendorDashboardProps {
  vendor: User;
}

export const VendorDashboard: React.FC<VendorDashboardProps> = ({ vendor }) => {
  const [tickets, setTickets] = useState<Ticket[]>(db.getTicketsByVendor(vendor.id));
  const [afterPhotos, setAfterPhotos] = useState<string[]>([]);
  const [activeResolvingTicket, setActiveResolvingTicket] = useState<Ticket | null>(null);

  const handleAfterPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setAfterPhotos((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleResolveTicket = () => {
    if (!activeResolvingTicket) return;

    const updated = {
      ...activeResolvingTicket,
      status: 'resolved' as const,
      photo_after: afterPhotos,
    };

    db.updateTicket(updated);
    setTickets(db.getTicketsByVendor(vendor.id));
    setActiveResolvingTicket(null);
    setAfterPhotos([]);
    alert('Shikayat (Ticket) resolved mark ho gayi hai!');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-indigo-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <span className="text-xs font-bold bg-indigo-500 px-2 py-0.5 rounded uppercase tracking-wider">
              Vendor Dashboard (Mistri Panel)
            </span>
            <h1 className="text-xl md:text-2xl font-bold mt-1">
              Khush Amdeed, {vendor.full_name}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full p-4 flex-1">
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-800 border-b pb-2">
            Aap ke assigned Tickets ({tickets.length})
          </h2>

          {tickets.length === 0 ? (
            <div className="text-center bg-white p-8 rounded-2xl border">
              <p className="text-slate-500">Aap ko koi ticket assign nahi kiya gaya.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {tickets.map((t) => {
                const prop = db.getPropertyById(t.property_id);
                return (
                  <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">
                          {prop ? prop.name : 'Unknown Property'}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 mt-1">{t.category}</h3>
                        <p className="text-sm text-slate-600 mt-1">{t.description}</p>
                        <p className="text-xs text-slate-400 mt-2">Urgency: <span className="font-semibold uppercase text-slate-600">{t.urgency}</span></p>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded font-bold border capitalize ${
                        t.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {t.status}
                      </span>
                    </div>

                    {t.status === 'assigned' && (
                      <div className="mt-4 pt-4 border-t flex flex-col gap-3">
                        <button
                          onClick={() => setActiveResolvingTicket(t)}
                          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl py-2.5 cursor-pointer transition-colors text-sm"
                        >
                          <CheckCircle className="w-5 h-5" />
                          <span>Kaam Mukammal Mark Karein (Resolve)</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Resolving Modal Screen */}
        {activeResolvingTicket && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white max-w-xl w-full rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="text-lg font-bold text-slate-800">Kaam Khatam Karein</h3>
                <button
                  onClick={() => {
                    setActiveResolvingTicket(null);
                    setAfterPhotos([]);
                  }}
                  className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
                >
                  Radd karein
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Kaam Khatam Hone ki Tasveerein (After Work Photos)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAfterPhotoUpload}
                  className="mt-1 block w-full border border-slate-300 rounded-xl p-1 bg-white cursor-pointer"
                />
                {afterPhotos.length > 0 && (
                  <div className="flex gap-2 flex-wrap mt-2">
                    {afterPhotos.map((img, idx) => (
                      <img key={idx} src={img} alt="after repair" className="w-16 h-16 object-cover border rounded-lg" />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  onClick={() => {
                    setActiveResolvingTicket(null);
                    setAfterPhotos([]);
                  }}
                  className="px-4 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                >
                  Radd karein
                </button>
                <button
                  onClick={handleResolveTicket}
                  className="px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer"
                >
                  Mark Done
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
