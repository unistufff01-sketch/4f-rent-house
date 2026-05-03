import React, { useState } from 'react';
import { db } from '../db';
import { User } from '../types';
import { ShieldAlert, Home, KeyRound } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [cnic, setCnic] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const allUsers = db.getUsers();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cnic || !pin) {
      setError('Meherbani karke apna CNIC aur PIN dono likhein.');
      return;
    }

    const matchedUser = allUsers.find((u) => u.cnic === cnic && u.hashed_pin === pin);
    if (matchedUser) {
      onLoginSuccess(matchedUser);
    } else {
      setError('Ghalat CNIC ya PIN. Malik se rabta karein agar masla ho.');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Top Branding Bar */}
      <div className="bg-slate-900 text-white py-3">
        <div className="max-w-md mx-auto px-4 flex items-center justify-center gap-2">
          <Home className="w-5 h-5 text-indigo-400" />
          <span className="font-bold text-lg">4F Kiraya Ghar</span>
          <span className="text-xs text-slate-400 ml-2">| By Ifthikhar Uddin Farooqui</span>
        </div>
      </div>

      {/* Main Login Card */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Header with Property Visual */}
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4">
              <Home className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">4F Kiraya Ghar</h1>
            <p className="text-indigo-100 text-sm mt-2">Mera apna karayedar management system</p>
          </div>

          {/* Login Form */}
          <div className="p-8 space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-bold text-slate-800">Login Karain</h2>
              <p className="text-sm text-slate-500 mt-1">Apna CNIC aur PIN daalkar andar aaien</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="cnic" className="block text-sm font-medium text-slate-700 mb-1.5">
                  CNIC Number
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    id="cnic"
                    name="cnic"
                    type="text"
                    placeholder="61101-1111111-1"
                    required
                    value={cnic}
                    onChange={(e) => setCnic(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-slate-900 text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pin" className="block text-sm font-medium text-slate-700 mb-1.5">
                  PIN Code
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    id="pin"
                    name="pin"
                    type="password"
                    required
                    maxLength={4}
                    placeholder="••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent text-slate-900 text-sm tracking-widest"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">
                  <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 cursor-pointer transition-all hover:shadow-lg"
              >
                Login Karain
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400">
                Agar aap ko login masla ho to property manager se rabta karein
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="py-4 text-center">
        <p className="text-xs text-slate-400">© 2026 4F Rent House - Private Property Management</p>
      </div>
    </div>
  );
};
