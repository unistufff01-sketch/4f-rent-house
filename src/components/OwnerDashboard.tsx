import React, { useState } from 'react';
import { db } from '../db';
import { Property, User } from '../types';
import { Plus, LayoutGrid, FileText, UserPlus, Download } from 'lucide-react';

interface OwnerDashboardProps {
  owner: User;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({ owner }) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'add_property' | 'managers' | 'csv'>('properties');
  const [properties, setProperties] = useState<Property[]>(db.getProperties());
  const [managers, setManagers] = useState<User[]>(
    db.getUsers().filter((u) => u.role === 'manager')
  );

  // Property creation form state
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [baseRent, setBaseRent] = useState<number>(0);
  const [logoUrl, setLogoUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3B82F6');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'manual_photo' | 'both'>('both');
  const [autoIncrement, setAutoIncrement] = useState(true);
  const [rentIncrementPercentage, setRentIncrementPercentage] = useState<number>(10);
  const [aiDamage, setAiDamage] = useState(false);
  const [lateFeeFixed, setLateFeeFixed] = useState<number>(500);
  const [legalNotice, setLegalNotice] = useState(false);
  const [vendorMarketplace, setVendorMarketplace] = useState(false);
  const [whatsappBot, setWhatsappBot] = useState(false);
  const [jazzcash, setJazzcash] = useState('');
  const [easypaisa, setEasypaisa] = useState('');
  const [bankDetails, setBankDetails] = useState('');
  const [ownerDisplayName, setOwnerDisplayName] = useState('Ifthikhar Uddin Farooqui');
  const [rules, setRules] = useState('');

  // Manager creation form state
  const [mName, setMName] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mCnic, setMCnic] = useState('');
  const [mPin, setMPin] = useState('');
  const [mPropId, setMPropId] = useState('');

  // CSV Report state
  const [csvMonth, setCsvMonth] = useState('2026-03');

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || baseRent <= 0) return;

    const newProp: Property = {
      id: `prop-${Date.now()}`,
      owner_id: owner.id,
      name,
      address,
      base_rent: baseRent,
      currency: 'PKR',
      logo_url: logoUrl,
      primary_color: primaryColor,
      payment_mode: paymentMode,
      auto_increment: autoIncrement,
      rent_increment_percentage: rentIncrementPercentage,
      ai_damage: aiDamage,
      legal_notice: legalNotice,
      vendor_marketplace: vendorMarketplace,
      whatsapp_bot: whatsappBot,
      owner_jazzcash: jazzcash,
      owner_easypaisa: easypaisa,
      owner_bank_details: bankDetails,
      late_fee_fixed: lateFeeFixed,
      late_fee_percentage: 0,
      owner_display_name: ownerDisplayName,
      rules_and_protocols: rules,
      created_at: new Date().toISOString(),
    };

    db.addProperty(newProp);
    setProperties(db.getProperties());
    setName('');
    setAddress('');
    setBaseRent(0);
    setLogoUrl('');
    setJazzcash('');
    setEasypaisa('');
    setBankDetails('');
    setActiveTab('properties');
    alert('Property kamyabi se shamil ho gayi!');
  };

  const handleAddManager = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName || !mCnic || !mPin || !mPropId) return;

    const newMgr: User = {
      id: `manager-${Date.now()}`,
      email: mEmail,
      phone: mPhone,
      cnic: mCnic,
      role: 'manager',
      full_name: mName,
      hashed_pin: mPin,
      property_id: mPropId,
    };

    db.addUser(newMgr);
    setManagers(db.getUsers().filter((u) => u.role === 'manager'));
    setMName('');
    setMEmail('');
    setMPhone('');
    setMCnic('');
    setMPin('');
    setActiveTab('managers');
    alert('Manager kamyabi se shamil ho gaya!');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadCSV = () => {
    const allPayments = db.getPayments();
    const allUsers = db.getUsers();

    // Filter by selected month
    const currentMonthPayments = allPayments.filter((p) => p.month === csvMonth);

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Tenant Name,CNIC,Property Name,Rent Amount,Month,Payment Status,Payment Method\\n";

    currentMonthPayments.forEach((p) => {
      const t = allUsers.find((u) => u.id === p.tenant_id);
      const pr = properties.find((pr) => pr.id === p.property_id);
      csvContent += `${t?.full_name || 'N/A'},${t?.cnic || 'N/A'},${pr?.name || 'N/A'},${p.amount},${p.month},${p.status},${p.payment_method}\\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `RentEase_Report_${csvMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header - Personalized Branding */}
      <header className="bg-gradient-to-r from-indigo-700 to-indigo-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xs">4F</span>
                </div>
                <span className="text-xs font-bold bg-indigo-500 px-2 py-0.5 rounded uppercase tracking-wider">
                  4F Kiraya Ghar
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-bold">
                Khush Amdeed, {owner.full_name}
              </h1>
              <p className="text-indigo-200 text-xs mt-1">Aap ki property management system</p>
            </div>
            <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('properties')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'properties' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Properties</span>
            </button>
            <button
              onClick={() => setActiveTab('add_property')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'add_property' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Nayi Property</span>
            </button>
            <button
              onClick={() => setActiveTab('managers')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'managers' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Managers</span>
            </button>
            <button
              onClick={() => setActiveTab('csv')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                activeTab === 'csv' ? 'bg-white text-indigo-700 shadow-sm' : 'hover:bg-indigo-500'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>CSV Reports</span>
            </button>
          </div>
          </div>
        </div>
      </header>

      {/* Main Panel Content */}
      <main className="max-w-7xl w-full mx-auto p-4 flex-1">
        {activeTab === 'properties' && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-800 border-b pb-2">
              Meri Properties ({properties.length})
            </h2>

            {properties.length === 0 ? (
              <div className="text-center bg-white p-8 rounded-2xl border border-slate-200">
                <p className="text-slate-500">Abhi tak koi property shamil nahi ki gayi.</p>
                <button
                  onClick={() => setActiveTab('add_property')}
                  className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Pehli property shamil karein
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {properties.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-shadow relative overflow-hidden"
                    style={{ borderTop: `4px solid ${p.primary_color}` }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        {p.logo_url ? (
                          <img src={p.logo_url} alt="Logo" className="w-12 h-12 object-cover rounded-xl" />
                        ) : (
                          <span className="text-2xl p-2 bg-indigo-50 rounded-xl">🏠</span>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900">{p.name}</h3>
                            <button 
                              onClick={() => {
                                const newName = prompt('Naya Naam (Roman Urdu):', p.name);
                                if (newName) {
                                  db.updateProperty({...p, name: newName});
                                  setProperties(db.getProperties());
                                }
                              }}
                              className="text-xs text-indigo-600 hover:underline"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{p.address}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{p.owner_display_name}</p>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            const newColor = prompt('Naya Theme Color (Hex Code):', p.primary_color);
                            if (newColor && newColor.startsWith('#')) {
                              db.updateProperty({...p, primary_color: newColor});
                              setProperties(db.getProperties());
                            }
                          }}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600"
                          title="Change Color"
                        >
                          🎨
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-sm text-slate-600">
                      <div>
                        <span className="text-xs font-medium text-slate-400 block">KIRAYA (Rent)</span>
                        <span className="font-bold text-indigo-600">{p.base_rent} PKR</span>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-slate-400 block">Adaigi ka treeka</span>
                        <span className="font-medium capitalize">{p.payment_mode === 'both' ? 'Cash & Proof Photo' : p.payment_mode === 'cash' ? 'Sirf Cash' : 'Sirf Proof Photo'}</span>
                      </div>
                    </div>

                    {/* Toggles Display badges */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {p.auto_increment && (
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg font-medium border border-emerald-100">
                          Auto Increase
                        </span>
                      )}
                      {p.ai_damage && (
                        <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-medium border border-blue-100">
                          AI Damage Detection
                        </span>
                      )}
                      {p.legal_notice && (
                        <span className="text-xs bg-rose-50 text-rose-700 px-2.5 py-1 rounded-lg font-medium border border-rose-100">
                          Legal Notices
                        </span>
                      )}
                      {p.vendor_marketplace && (
                        <span className="text-xs bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg font-medium border border-amber-100">
                          Vendor Marketplace
                        </span>
                      )}
                      {p.whatsapp_bot && (
                        <span className="text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-lg font-medium border border-teal-100">
                          WhatsApp Notifications
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'add_property' && (
          <div className="max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 border-b pb-2 mb-5">
              Nayi Property ki Tafseelat (Add New Property)
            </h2>

            <form onSubmit={handleAddProperty} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Property ka Naam (Roman Urdu)</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Ali Heights G-11"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mukammal Pata (Address)</label>
                  <input
                    type="text"
                    required
                    placeholder="Pata likhein..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Base Rent (PKR)</label>
                  <input
                    type="number"
                    required
                    placeholder="0"
                    value={baseRent || ''}
                    onChange={(e) => setBaseRent(Number(e.target.value))}
                    className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Primary Color (Theme)</label>
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="mt-1 w-full h-11 p-1 cursor-pointer border border-slate-300 rounded-xl bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Rent Adaigi ka Treeka (Payment mode)</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as any)}
                  className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  <option value="both">Cash aur Proof Photo Dono (Recommened)</option>
                  <option value="manual_photo">Sirf Proof Photo Upload</option>
                  <option value="cash">Sirf Cash</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Rent Increment (%) - Agreement ke baad</label>
                  <input
                    type="number"
                    required
                    placeholder="E.g., 10"
                    value={rentIncrementPercentage}
                    onChange={(e) => setRentIncrementPercentage(Number(e.target.value))}
                    className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm"
                  />
                  <p className="text-xs text-slate-500 mt-1">Har saal agreement renew hone par rent itna % barhega</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Late Fee (PKR) - 5 tareekh ke baad</label>
                  <input
                    type="number"
                    required
                    placeholder="E.g., 500"
                    value={lateFeeFixed}
                    onChange={(e) => setLateFeeFixed(Number(e.target.value))}
                    className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-sm"
                  />
                  <p className="text-xs text-slate-500 mt-1">Agar tenant 5 tareekh ke baad pay kare</p>
                </div>
              </div>

              <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Features ke Toggles</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                    <span className="text-sm font-medium text-slate-700">Auto Increment (Sana ki barhoti)</span>
                    <input type="checkbox" checked={autoIncrement} onChange={() => setAutoIncrement(!autoIncrement)} className="w-4 h-4 rounded text-indigo-600" />
                  </label>
                  <label className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                    <span className="text-sm font-medium text-slate-700">AI Damage Detection</span>
                    <input type="checkbox" checked={aiDamage} onChange={() => setAiDamage(!aiDamage)} className="w-4 h-4 rounded text-indigo-600" />
                  </label>
                  <label className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                    <span className="text-sm font-medium text-slate-700">Legal Notice Generator</span>
                    <input type="checkbox" checked={legalNotice} onChange={() => setLegalNotice(!legalNotice)} className="w-4 h-4 rounded text-indigo-600" />
                  </label>
                  <label className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                    <span className="text-sm font-medium text-slate-700">Vendor Marketplace</span>
                    <input type="checkbox" checked={vendorMarketplace} onChange={() => setVendorMarketplace(!vendorMarketplace)} className="w-4 h-4 rounded text-indigo-600" />
                  </label>
                  <label className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-xl cursor-pointer">
                    <span className="text-sm font-medium text-slate-700">WhatsApp Reminders</span>
                    <input type="checkbox" checked={whatsappBot} onChange={() => setWhatsappBot(!whatsappBot)} className="w-4 h-4 rounded text-indigo-600" />
                  </label>
                </div>
              </div>

              <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Malik ki Adaigi aur Branding</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                   <div>
                    <label className="block text-xs font-semibold text-slate-600">Owner Display Name (Header me dikhayi dega)</label>
                    <input type="text" placeholder="By Ifthikhar Uddin Farooqui" value={ownerDisplayName} onChange={(e) => setOwnerDisplayName(e.target.value)} className="mt-1 text-sm border border-slate-300 rounded-xl p-2.5 w-full focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Rules & Protocols (Tenant ko dikhayi denge)</label>
                    <textarea placeholder="Pankha saaf rakhein, rent time pe dein..." value={rules} onChange={(e) => setRules(e.target.value)} className="mt-1 text-sm border border-slate-300 rounded-xl p-2.5 w-full focus:outline-none focus:ring-2 focus:ring-indigo-600 h-20" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Owner JazzCash Number</label>
                    <input type="text" placeholder="E.g. 03001234567" value={jazzcash} onChange={(e) => setJazzcash(e.target.value)} className="mt-1 text-sm border border-slate-300 rounded-xl p-2.5 w-full focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Owner EasyPaisa Number</label>
                    <input type="text" placeholder="E.g. 03459876543" value={easypaisa} onChange={(e) => setEasypaisa(e.target.value)} className="mt-1 text-sm border border-slate-300 rounded-xl p-2.5 w-full focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Owner Bank Account (IBAN/AC)</label>
                    <input type="text" placeholder="E.g. HBL 123-456" value={bankDetails} onChange={(e) => setBankDetails(e.target.value)} className="mt-1 text-sm border border-slate-300 rounded-xl p-2.5 w-full focus:outline-none focus:ring-2 focus:ring-indigo-600" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Logo Lagayein (Logo upload)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="mt-1 block w-full border border-slate-300 rounded-xl p-1 bg-white focus:outline-none cursor-pointer"
                />
                {logoUrl && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={logoUrl} alt="logo preview" className="w-14 h-14 object-cover rounded-xl border" />
                    <button type="button" onClick={() => setLogoUrl('')} className="text-xs text-rose-600 underline">Mitaein</button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 cursor-pointer transition-colors mt-4"
              >
                Nayi Property Shamil Karain
              </button>
            </form>
          </div>
        )}

        {activeTab === 'managers' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm h-fit">
              <h2 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">
                Manager Shamil Karain
              </h2>
              <form onSubmit={handleAddManager} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mukammal Naam (Full Name)</label>
                  <input type="text" required placeholder="Sajid Mehmood" value={mName} onChange={(e) => setMName(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">CNIC Number</label>
                  <input type="text" required placeholder="61101-2222222-2" value={mCnic} onChange={(e) => setMCnic(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">PIN Code</label>
                  <input type="password" required placeholder="E.g. 1234" value={mPin} onChange={(e) => setMPin(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email (Optional)</label>
                  <input type="email" placeholder="manager@rentease.pk" value={mEmail} onChange={(e) => setMEmail(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Mobile Number (Optional)</label>
                  <input type="text" placeholder="03451112222" value={mPhone} onChange={(e) => setMPhone(e.target.value)} className="mt-1 w-full p-2.5 text-sm border border-slate-300 rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Property Select Karein</label>
                  <select required value={mPropId} onChange={(e) => setMPropId(e.target.value)} className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl text-slate-900 text-sm">
                    <option value="">Chunain...</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white font-semibold rounded-xl py-3 mt-2 hover:bg-indigo-700 cursor-pointer transition-colors text-sm">
                  Manager Shamil Karain
                </button>
              </form>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h2 className="text-lg font-bold text-slate-800 border-b pb-2">
                Mojood Managers ({managers.length})
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {managers.map((m) => {
                  const prop = properties.find((p) => p.id === m.property_id);
                  return (
                    <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-bold text-indigo-600 uppercase">Manager</span>
                        <h3 className="font-bold text-slate-900 mt-0.5">{m.full_name}</h3>
                        <p className="text-xs text-slate-500">CNIC: {m.cnic}</p>
                        {m.email && <p className="text-xs text-slate-500">Email: {m.email}</p>}
                        {m.phone && <p className="text-xs text-slate-500">Phone: {m.phone}</p>}
                      </div>
                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Property: {prop ? prop.name : 'N/A'}</span>
                        <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">PIN: {m.hashed_pin}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'csv' && (
          <div className="max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">
              Monthly CSV Download
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Apni tamam properties ki adaigiyon ka record ek file mein download karein taake aap Excel mein kholein sakein.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Mahina Select Karein (Month)</label>
                <input
                  type="month"
                  value={csvMonth}
                  onChange={(e) => setCsvMonth(e.target.value)}
                  className="mt-1 w-full p-2.5 border border-slate-300 rounded-xl bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <button
                onClick={handleDownloadCSV}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white hover:bg-indigo-700 font-semibold rounded-xl py-3 cursor-pointer transition-colors mt-2"
              >
                <Download className="w-5 h-5" />
                <span>CSV download karein</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
