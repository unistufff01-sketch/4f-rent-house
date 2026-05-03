import React, { useState } from 'react';
import { db } from '../db';
import { User, Payment, Ticket } from '../types';
import { Wallet, Image, CheckCircle, FileText, AlertCircle, Wrench } from 'lucide-react';

interface TenantDashboardProps {
  tenant: User;
}

export const TenantDashboard: React.FC<TenantDashboardProps> = ({ tenant }) => {
  const property = db.getPropertyById(tenant.property_id || '');
  const [activeTab, setActiveTab] = useState<'home' | 'pay' | 'handover' | 'issues'>('home');

  const [payments, setPayments] = useState<Payment[]>(
    db.getPaymentsByTenant(tenant.id)
  );
  const [tickets, setTickets] = useState<Ticket[]>(
    db.getTicketsByTenant(tenant.id)
  );
  const handover = db.getHandoverByTenant(tenant.id);

  const [isSignOpen, setIsSignOpen] = useState(false);
  const [otp, setOtp] = useState('');
  const [isAgreementSigned, setIsAgreementSigned] = useState(handover ? handover.is_signed : false);

  const [payMode, setPayMode] = useState<'manual_photo' | 'cash'>('manual_photo');
  const [payAmount, setPayAmount] = useState<number>(property?.base_rent || 0);
  const [payProof, setPayProof] = useState<string>('');
  const [payMonth, setPayMonth] = useState('2026-03');

  const [tCategory, setTCategory] = useState('Bijli ka kaam (Electrical)');
  const [tDesc, setTDesc] = useState('');

  const handleSignAgreement = () => {
    if (otp !== '1234') {
      alert('Ghalat OTP Code! Meherbani karke 1234 use karein.');
      return;
    }
    if (handover) {
      db.updateHandover({ ...handover, is_signed: true });
    }
    setIsAgreementSigned(true);
    setIsSignOpen(false);
    alert('Agreement kamyabi se sign ho gaya hai!');
  };

  const handleUploadPaymentProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPayProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitRentProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (payMode === 'manual_photo' && !payProof) {
      alert('Meherbani karke screenshot lazmi upload karein.');
      return;
    }

    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      tenant_id: tenant.id,
      property_id: property?.id || '',
      amount: payAmount,
      month: payMonth,
      due_date: `${payMonth}-05`,
      status: 'pending',
      payment_method: payMode,
      proof_photo_url: payMode === 'manual_photo' ? payProof : undefined,
      late_fee: 0,
      total_paid: 0,
    };

    db.addPayment(newPayment);
    setPayments(db.getPaymentsByTenant(tenant.id));
    setPayProof('');
    setActiveTab('home');
    alert('Aap ki rent payment details manager ko bhej di gayien!');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tDesc) return;

    const newTicket: Ticket = {
      id: `tick-${Date.now()}`,
      tenant_id: tenant.id,
      property_id: property?.id || '',
      category: tCategory,
      urgency: 'medium',
      description: tDesc,
      photo_before: [],
      photo_after: [],
      status: 'open',
      created_at: new Date().toISOString(),
    };

    db.addTicket(newTicket);
    setTickets(db.getTicketsByTenant(tenant.id));
    setTCategory('Bijli ka kaam (Electrical)');
    setTDesc('');
    setActiveTab('issues');
    alert('Aap ka ticket kamyabi se ban gaya hai.');
  };

  if (!property) {
    return (
      <div className="p-8 text-center bg-red-50 text-red-600 rounded-2xl border border-red-200">
        Aap ka koi property assigned nahi hai. Malik ya Manager se rabta karein.
      </div>
    );
  }

  const themeStyle = { borderTop: `4px solid ${property.primary_color || '#3B82F6'}` };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-indigo-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            {property.logo_url ? (
              <img src={property.logo_url} alt="Logo" className="w-12 h-12 object-cover rounded-xl border border-white/20" />
            ) : (
              <span className="text-3xl p-1.5 bg-white/10 backdrop-blur-md rounded-xl">🏡</span>
            )}
            <div>
              <span className="text-xs font-bold bg-indigo-500 px-2 py-0.5 rounded uppercase tracking-wider">
                Karayedar Dashboard (Tenant)
              </span>
              <h1 className="text-xl md:text-2xl font-bold mt-1">
                {property.name} (Welcome, {tenant.full_name})
              </h1>
            </div>
          </div>

          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setActiveTab('home')} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === 'home' ? 'bg-white text-indigo-700' : 'hover:bg-indigo-500'}`}>
              <Wallet className="w-4 h-4" /> <span>Ghar & Rent</span>
            </button>
            <button onClick={() => setActiveTab('pay')} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === 'pay' ? 'bg-white text-indigo-700' : 'hover:bg-indigo-500'}`}>
              <FileText className="w-4 h-4" /> <span>Rent Bhejo</span>
            </button>
            <button onClick={() => setActiveTab('handover')} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === 'handover' ? 'bg-white text-indigo-700' : 'hover:bg-indigo-500'}`}>
              <Image className="w-4 h-4" /> <span>Handover</span>
            </button>
            <button onClick={() => setActiveTab('issues')} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === 'issues' ? 'bg-white text-indigo-700' : 'hover:bg-indigo-500'}`}>
              <Wrench className="w-4 h-4" /> <span>Issue uthao</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full p-4 flex-1">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3" style={themeStyle}>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Aap ka Profile</span>
                <h3 className="text-xl font-bold text-slate-900">{tenant.full_name}</h3>
                <p className="text-sm font-semibold text-slate-500">CNIC: {tenant.cnic}</p>
                {!isAgreementSigned ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-3 text-amber-800 text-sm">
                    <div className="flex gap-2 font-bold items-center"><AlertCircle className="w-5 h-5" /><span>Agreement unsigned</span></div>
                    <button onClick={() => setIsSignOpen(true)} className="w-full bg-amber-600 text-white font-bold py-2 rounded-xl text-xs">Sign Karein</button>
                  </div>
                ) : (
                  <div className="flex gap-2 items-center text-emerald-600 font-semibold text-sm"><CheckCircle className="w-5 h-5" /><span>Agreement Signed</span></div>
                )}
              </div>

              <div className="md:col-span-2 space-y-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-800 border-b pb-2 mb-3">Ghar ke Rules</h3>
                  <div className="p-4 bg-amber-50 rounded-xl"><p className="text-sm text-amber-900 whitespace-pre-wrap">{property.rules_and_protocols || 'Koi rules nahi hain.'}</p></div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-base font-bold text-slate-800 border-b pb-2 mb-3">Payment Info</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-50 border rounded-xl"><span className="text-xs block text-slate-400">JazzCash</span><span className="font-bold">{property.owner_jazzcash}</span></div>
                    <div className="p-3 bg-slate-50 border rounded-xl"><span className="text-xs block text-slate-400">EasyPaisa</span><span className="font-bold">{property.owner_easypaisa}</span></div>
                    <div className="p-3 bg-slate-50 border rounded-xl"><span className="text-xs block text-slate-400">Bank</span><span className="text-sm font-bold">{property.owner_bank_details}</span></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-800 border-b pb-1">Rent History</h2>
              {payments.map((p) => (
                <div key={p.id} className="bg-white border p-4 rounded-xl flex justify-between items-center">
                  <div><h4 className="font-bold">{p.month} Rent</h4><p className="text-sm">Amount: {p.amount} PKR</p></div>
                  <span className={`text-xs px-2 py-1 rounded font-bold ${p.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{p.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'pay' && (
          <div className="max-w-xl bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
             <h2 className="text-xl font-bold border-b pb-2">Rent Bhejo</h2>
             <form onSubmit={handleSubmitRentProof} className="space-y-4">
                <input type="month" required value={payMonth} onChange={(e) => setPayMonth(e.target.value)} className="w-full border p-2.5 rounded-xl" />
                <input type="number" required value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="w-full border p-2.5 rounded-xl" />
                <select value={payMode} onChange={(e) => setPayMode(e.target.value as any)} className="w-full border p-2.5 rounded-xl">
                  <option value="manual_photo">Screenshot</option>
                  <option value="cash">Cash</option>
                </select>
                {payMode === 'manual_photo' && <input type="file" accept="image/*" onChange={handleUploadPaymentProof} className="w-full border p-1 rounded-xl" />}
                <button type="submit" className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-semibold">Jama Karein</button>
             </form>
          </div>
        )}

        {activeTab === 'handover' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold border-b pb-2">Handover Details</h2>
            {handover ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border p-5 rounded-2xl"><h3 className="font-bold mb-3">Inventory</h3>{Object.entries(handover.items_condition).map(([item, status]) => (<div key={item} className="flex justify-between p-2 border-b"><span>{item}</span><span className="font-bold uppercase text-xs">{status}</span></div>))}</div>
                <div className="bg-white border p-5 rounded-2xl"><h3 className="font-bold mb-3">Photos</h3><div className="grid grid-cols-2 gap-2">{handover.photo_urls.map((u, i) => (<img key={i} src={u} className="w-full h-32 object-cover rounded-xl" />))}</div></div>
              </div>
            ) : <p>Record nahi milay.</p>}
          </div>
        )}

        {activeTab === 'issues' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border p-5 rounded-2xl h-fit shadow-sm">
              <h2 className="font-bold border-b pb-2 mb-4">Issue Uthao</h2>
              <form onSubmit={handleCreateTicket} className="space-y-4">
                <select value={tCategory} onChange={(e) => setTCategory(e.target.value)} className="w-full border p-2.5 rounded-xl"><option value="Bijli">Bijli</option><option value="Plumbing">Plumbing</option></select>
                <textarea required placeholder="Explain..." value={tDesc} onChange={(e) => setTDesc(e.target.value)} className="w-full border p-2.5 rounded-xl h-24" />
                <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl">Bhejein</button>
              </form>
            </div>
            <div className="md:col-span-2 space-y-4">
              <h2 className="font-bold border-b pb-2">Aap ki Shikayat</h2>
              {tickets.map(t => (<div key={t.id} className="bg-white border p-4 rounded-2xl"><h4 className="font-bold">{t.category}</h4><p className="text-sm">{t.description}</p></div>))}
            </div>
          </div>
        )}

        {isSignOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white max-w-xl w-full rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold">Agreement</h3>
              <p className="text-sm bg-slate-50 p-4 rounded-xl">Rent time pe dein aur ghar saaf rakhein. Damage ki soorat me deposit kaata jaye ga.</p>
              <input type="text" placeholder="OTP: 1234" value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full border p-2.5 rounded-xl" />
              <div className="flex justify-end gap-2"><button onClick={() => setIsSignOpen(false)} className="px-4 py-2">Cancel</button><button onClick={handleSignAgreement} className="px-4 py-2 bg-indigo-600 text-white rounded-xl">Sign</button></div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
