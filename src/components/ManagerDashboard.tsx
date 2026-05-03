import React, { useState } from 'react';
import { db } from '../db';
import { User, Payment, Handover, Ticket } from '../types';
import { UserPlus, ClipboardList, AlertCircle, Wrench, Image, CheckSquare } from 'lucide-react';

interface ManagerDashboardProps {
  manager: User;
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ manager }) => {
  const property = db.getPropertyById(manager.property_id || '');
  const [activeTab, setActiveTab] = useState<'tenants' | 'add_tenant' | 'payments' | 'tickets'>('tenants');

  // Add Tenant state
  const [tName, setTName] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tPhone, setTPhone] = useState('');
  const [tCnic, setTCnic] = useState('');
  const [tPin, setTPin] = useState('');
  const [handoverPhotos, setHandoverPhotos] = useState<string[]>([]);
  const [inventory, setInventory] = useState<Record<string, 'theek' | 'kharab'>>({
    'pankha': 'theek',
    'geyser': 'theek',
    'bijli': 'theek',
    'deewarein': 'theek',
  });

  // Database listings
  const [tenants, setTenants] = useState<User[]>(
    db.getUsers().filter((u) => u.property_id === manager.property_id && u.role === 'tenant')
  );
  const [payments, setPayments] = useState<Payment[]>(
    db.getPaymentsByProperty(manager.property_id || '')
  );
  const [tickets, setTickets] = useState<Ticket[]>(
    db.getTicketsByProperty(manager.property_id || '')
  );
  const allVendors = db.getUsers().filter((u) => u.role === 'vendor');

  // Checkout AI state
  const [activeCheckoutTenant, setActiveCheckoutTenant] = useState<User | null>(null);
  const [checkoutPhotos, setCheckoutPhotos] = useState<string[]>([]);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Add tenant handover photo upload
  const handleHandoverPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setHandoverPhotos((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName || !tCnic || !tPin) return;

    const newTenant: User = {
      id: `tenant-${Date.now()}`,
      email: tEmail,
      phone: tPhone,
      cnic: tCnic,
      role: 'tenant',
      full_name: tName,
      hashed_pin: tPin,
      property_id: manager.property_id,
    };

    db.addUser(newTenant);

    // Save Handover details too
    const handover: Handover = {
      id: `hand-${Date.now()}`,
      property_id: manager.property_id || '',
      tenant_id: newTenant.id,
      photo_urls: handoverPhotos,
      items_condition: inventory,
      is_signed: false,
      created_at: new Date().toISOString(),
    };
    db.addHandover(handover);

    // Pre-create some pending payment for current/next month
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      tenant_id: newTenant.id,
      property_id: manager.property_id || '',
      amount: property?.base_rent || 0,
      month: '2026-03',
      due_date: '2026-03-05',
      status: 'pending',
      payment_method: 'manual_photo',
      late_fee: 0,
      total_paid: 0,
    };
    db.addPayment(newPayment);

    // Create Notification
    db.addNotification({
      id: `notif-${Date.now()}`,
      user_id: newTenant.id,
      title: 'Naya Kirayedar!',
      message: 'Aap ka RentEase pe account ban gaya hai. Apna CNIC aur PIN code daalkar login karein.',
      is_read: false,
      sent_at: new Date().toISOString(),
    });

    setTenants(db.getUsers().filter((u) => u.property_id === manager.property_id && u.role === 'tenant'));
    setPayments(db.getPaymentsByProperty(manager.property_id || ''));

    setTName('');
    setTEmail('');
    setTPhone('');
    setTCnic('');
    setTPin('');
    setHandoverPhotos([]);
    setActiveTab('tenants');
    alert('Karayedar aur handover details kamyabi se shamil ho gayien!');
  };

  // Payment operations
  const handleApprovePayment = (payment: Payment) => {
    const updated = {
      ...payment,
      status: 'approved' as const,
      approved_by: manager.id,
      approved_at: new Date().toISOString(),
    };
    db.updatePayment(updated);
    setPayments(db.getPaymentsByProperty(manager.property_id || ''));
    alert('Payment kamyabi se approve ho gayi!');
  };

  const handleRejectPayment = (payment: Payment) => {
    const updated = {
      ...payment,
      status: 'rejected' as const,
    };
    db.updatePayment(updated);
    setPayments(db.getPaymentsByProperty(manager.property_id || ''));
    alert('Payment radd (reject) kardi gayi!');
  };

  const handleMarkCashReceived = (payment: Payment) => {
    const updated = {
      ...payment,
      status: 'approved' as const,
      payment_method: 'cash' as const,
      approved_by: manager.id,
      approved_at: new Date().toISOString(),
    };
    db.updatePayment(updated);
    setPayments(db.getPaymentsByProperty(manager.property_id || ''));
    alert('Cash payment mark kardi gayi!');
  };

  // Maintenance operations
  const handleAssignVendor = (ticket: Ticket, vendorId: string) => {
    const updated = {
      ...ticket,
      status: 'assigned' as const,
      assigned_vendor_id: vendorId,
    };
    db.updateTicket(updated);
    setTickets(db.getTicketsByProperty(manager.property_id || ''));
    alert('Ticket Vendor ko assign kardia gaya!');
  };

  // Checkout (Move-out) photos upload
  const handleCheckoutPhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setCheckoutPhotos((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  // Run AI Damage analysis simulation
  const runAiAnalysis = () => {
    if (!activeCheckoutTenant) return;
    setIsAiLoading(true);
    setAiAnalysisResult('');

    // Simulated TensorFlow analysis of before/after
    setTimeout(() => {
      setIsAiLoading(false);
      const isDamage = Math.random() > 0.4;
      if (isDamage) {
        setAiAnalysisResult(
          'Damage paya gaya! Deewaron par rang utra hua hai aur pankha kharab hai. 5,000 PKR deposit se kaatne ka mashwara hai.'
        );
      } else {
        setAiAnalysisResult(
          'Sab kuch theek hai! Koi khaas damage nahi paya gaya. Security deposit wapas karne ka mashwara hai.'
        );
      }
    }, 2000);
  };

  const handleCompleteCheckout = () => {
    if (!activeCheckoutTenant) return;

    // Delete or remove tenant from property
    const t = activeCheckoutTenant;
    const updatedUser = { ...t, property_id: undefined };
    db.updateUser(updatedUser);

    setTenants(db.getUsers().filter((u) => u.property_id === manager.property_id && u.role === 'tenant'));
    setActiveCheckoutTenant(null);
    setCheckoutPhotos([]);
    setAiAnalysisResult('');
    alert('Karayedar move-out complete ho gaya.');
  };

  if (!property) {
    return (
      <div className="p-8 text-center bg-red-50 text-red-600 rounded-2xl border border-red-200">
        Manager ka property id maujood nahi hai. Malik se rabta karein.
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Property banner and navigation */}
      <header className="bg-indigo-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold bg-indigo-500 px-2 py-0.5 rounded uppercase tracking-wider">
              Manager Panel
            </span>
            <h1 className="text-xl md:text-2xl font-bold mt-1">
              {property.name} ({property.address})
            </h1>
            <p className="text-indigo-200 text-xs">Manager: {manager.full_name}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('tenants')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'tenants' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Karayedar ki list</span>
            </button>
            <button
              onClick={() => setActiveTab('add_tenant')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'add_tenant' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Naya karayedar</span>
            </button>
            <button
              onClick={() => setActiveTab('payments')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'payments' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              <span>Rent Approvals</span>
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'tickets' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>Tickets</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full p-4 flex-1">
        {activeTab === 'tenants' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b pb-2">
              <h2 className="text-lg font-bold text-slate-800">
                Karayedaron ka record ({tenants.length})
              </h2>
            </div>

            {tenants.length === 0 ? (
              <div className="text-center bg-white p-8 rounded-2xl border border-slate-200">
                <p className="text-slate-500">Is property mein koi karayedar shamil nahi hai.</p>
                <button
                  onClick={() => setActiveTab('add_tenant')}
                  className="mt-3 px-4 py-2 bg-indigo-600 text-white font-medium text-sm rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  Naya karayedar shamil karein
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {tenants.map((t) => (
                  <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-indigo-600 uppercase">Kirayedar</span>
                        <h3 className="text-lg font-bold text-slate-900 mt-0.5">{t.full_name}</h3>
                        <p className="text-sm font-medium text-slate-500">CNIC: {t.cnic}</p>
                        {t.phone && <p className="text-sm text-slate-500">Phone: {t.phone}</p>}
                        {t.email && <p className="text-sm text-slate-500">Email: {t.email}</p>}
                      </div>
                      <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-lg">
                        PIN: {t.hashed_pin}
                      </span>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex gap-3">
                      <button
                        onClick={() => setActiveCheckoutTenant(t)}
                        className="flex-1 bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-xs md:text-sm py-2.5 rounded-xl text-center cursor-pointer transition-colors"
                      >
                        Karayedar Gaya (Checkout)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Move out Modal / Screen */}
            {activeCheckoutTenant && (
              <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white max-w-2xl w-full rounded-2xl p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center border-b pb-2">
                    <h3 className="text-lg font-bold text-slate-800">
                      Checkout Move-out: {activeCheckoutTenant.full_name}
                    </h3>
                    <button
                      onClick={() => {
                        setActiveCheckoutTenant(null);
                        setCheckoutPhotos([]);
                        setAiAnalysisResult('');
                      }}
                      className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
                    >
                      Band Karein
                    </button>
                  </div>

                  {property.ai_damage && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-700 p-4 rounded-xl text-xs sm:text-sm space-y-1.5">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span className="font-bold">AI Damage Detection ON Hai</span>
                      </div>
                      <p>Tasveerein upload karein taake machine system handover photos se compare karke damage bataye.</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700">Checkout Tasveerein (Handover Photos)</label>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleCheckoutPhotos}
                      className="mt-1 block w-full border border-slate-300 rounded-xl p-1 bg-white text-sm cursor-pointer focus:outline-none"
                    />
                    {checkoutPhotos.length > 0 && (
                      <div className="flex gap-2 flex-wrap mt-2">
                        {checkoutPhotos.map((img, idx) => (
                          <img key={idx} src={img} alt="checkout" className="w-16 h-16 object-cover rounded-lg border" />
                        ))}
                      </div>
                    )}
                  </div>

                  {property.ai_damage && (
                    <div className="space-y-3 border-t pt-3">
                      <button
                        onClick={runAiAnalysis}
                        disabled={checkoutPhotos.length === 0}
                        className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700 cursor-pointer text-sm"
                      >
                        {isAiLoading ? 'AI Analysis Chal Raha Hai...' : 'AI Analysis Karein'}
                      </button>

                      {aiAnalysisResult && (
                        <div className="p-3.5 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-sm font-medium">
                          <strong>AI Result:</strong> {aiAnalysisResult}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <button
                      onClick={() => {
                        setActiveCheckoutTenant(null);
                        setCheckoutPhotos([]);
                        setAiAnalysisResult('');
                      }}
                      className="px-4 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                    >
                      Radd karein
                    </button>
                    <button
                      onClick={handleCompleteCheckout}
                      className="px-4 py-2 text-sm bg-rose-600 hover:bg-rose-700 text-white rounded-xl cursor-pointer"
                    >
                      Confirm Move-out
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'add_tenant' && (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 border-b pb-2 mb-4">
              Naya Karayedar (Add New Tenant)
            </h2>

            <form onSubmit={handleAddTenant} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Pura Naam (Full Name)</label>
                  <input type="text" required placeholder="E.g., Bilal Khan" value={tName} onChange={(e) => setTName(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">CNIC Number</label>
                  <input type="text" required placeholder="E.g., 61101-3333333-3" value={tCnic} onChange={(e) => setTCnic(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email Address (Optional)</label>
                  <input type="email" placeholder="tenant@gmail.com" value={tEmail} onChange={(e) => setTEmail(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">WhatsApp/Mobile Number</label>
                  <input type="text" placeholder="03121112222" value={tPhone} onChange={(e) => setTPhone(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Auto PIN Code</label>
                <input type="password" required placeholder="PIN likhein..." value={tPin} onChange={(e) => setTPin(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
              </div>

              {/* Handover photos */}
              <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Handover Ki Tasveerein (Before Move-in Photos)
                </h3>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleHandoverPhotoUpload}
                  className="block w-full border border-slate-300 rounded-xl bg-white p-1 cursor-pointer"
                />
                {handoverPhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {handoverPhotos.map((img, idx) => (
                      <img key={idx} src={img} alt="handover" className="w-16 h-16 object-cover rounded-lg border" />
                    ))}
                  </div>
                )}
              </div>

              {/* Inventory checklist */}
              <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Asasay Aur Saman Ki Checklist (Inventory)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(inventory).map(([item, status]) => (
                    <div key={item} className="flex items-center justify-between p-3 bg-white border rounded-xl">
                      <span className="text-sm font-medium text-slate-700 capitalize">{item}</span>
                      <select
                        value={status}
                        onChange={(e) => setInventory((prev) => ({ ...prev, [item]: e.target.value as any }))}
                        className="text-sm border border-slate-200 rounded-lg p-1.5 bg-slate-50"
                      >
                        <option value="theek">Theek (OK)</option>
                        <option value="kharab">Kharab</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white font-semibold rounded-xl py-3 mt-2 hover:bg-indigo-700 cursor-pointer transition-colors">
                Tenant Shamil Karein
              </button>
            </form>
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-800 border-b pb-2">
              Pending Approvals aur Ledger
            </h2>

            <div className="grid grid-cols-1 gap-4">
              {payments.map((p) => {
                const t = tenants.find((u) => u.id === p.tenant_id);
                return (
                  <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-sm">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <div className="flex gap-2 items-center">
                          <h4 className="font-bold text-slate-900">{t?.full_name || 'N/A'}</h4>
                          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">{p.month}</span>
                          <span
                            className={`text-xs px-2.5 py-1 rounded font-bold border ${
                              p.status === 'approved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                : p.status === 'rejected'
                                ? 'bg-rose-50 text-rose-700 border-rose-100'
                                : 'bg-amber-50 text-amber-700 border-amber-100'
                            }`}
                          >
                            {p.status === 'approved' ? 'Masool (Paid)' : p.status === 'rejected' ? 'Radd' : 'Adaigi baqi'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 mt-1">Rent Amount: <span className="font-bold text-indigo-600">{p.amount} PKR</span></p>
                        <p className="text-xs text-slate-500">Method: <span className="font-medium capitalize">{p.payment_method === 'manual_photo' ? 'Screenshot' : 'Cash'}</span></p>
                      </div>

                      {p.status === 'pending' && (
                        <div className="flex gap-3 flex-wrap">
                          {p.proof_photo_url && (
                            <a
                              href={p.proof_photo_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-xs text-indigo-600 font-semibold bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-200 px-3 py-2 rounded-xl cursor-pointer"
                            >
                              <Image className="w-4 h-4" />
                              <span>Screenshot dekhein</span>
                            </a>
                          )}
                          <button
                            onClick={() => handleApprovePayment(p)}
                            className="text-xs md:text-sm bg-emerald-600 hover:bg-emerald-700 font-bold text-white px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectPayment(p)}
                            className="text-xs md:text-sm bg-rose-600 hover:bg-rose-700 font-bold text-white px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {p.status !== 'approved' && p.payment_method !== 'cash' && (
                        <div>
                          <button
                            onClick={() => handleMarkCashReceived(p)}
                            className="text-xs bg-teal-50 text-teal-700 border border-teal-200 font-bold px-3 py-2.5 rounded-xl cursor-pointer hover:bg-teal-100/60"
                          >
                            Mark Cash Received
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-800 border-b pb-2">
              Maintenance Tickets
            </h2>

            {tickets.length === 0 ? (
              <div className="text-center bg-white p-8 rounded-2xl border border-slate-200">
                <p className="text-slate-500">Koi active ticket nahi hai.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {tickets.map((t) => {
                  const tenant = tenants.find((u) => u.id === t.tenant_id);
                  const assignedVendor = allVendors.find((u) => u.id === t.assigned_vendor_id);

                  return (
                    <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-sm">
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                        <div>
                          <div className="flex gap-2 items-center">
                            <h4 className="font-bold text-slate-900">{t.category}</h4>
                            <span className={`text-xs px-2.5 py-1 rounded font-bold border capitalize ${
                              t.urgency === 'high' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                              {t.urgency} Urgency
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mt-1">{t.description}</p>
                          <p className="text-xs text-slate-500 mt-2">Reporter: <span className="font-semibold text-slate-700">{tenant?.full_name || 'Tenant'}</span></p>
                          <p className="text-xs text-slate-500">Vendor: <span className="font-bold text-indigo-600">{assignedVendor ? assignedVendor.full_name : 'No vendor assigned yet'}</span></p>
                        </div>

                        {t.status === 'open' && property.vendor_marketplace && (
                          <div className="flex items-center gap-2">
                            <select
                              onChange={(e) => handleAssignVendor(t, e.target.value)}
                              className="text-xs p-2.5 border border-slate-300 rounded-xl bg-slate-50 text-slate-900 cursor-pointer font-medium"
                            >
                              <option value="">Vendor Assign Karein...</option>
                              {allVendors.map((v) => (
                                <option key={v.id} value={v.id}>{v.full_name} ({v.email || v.phone})</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
