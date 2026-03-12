import React, { useState } from 'react';

export default function App() {
  const [view, setView] = useState('login'); 
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [workerData, setWorkerData] = useState({
    name: '', phone_no: '', platform: 'Swiggy', city: '', zone: ''
  });
  
  // New state to hold data from our API
  const [riskResults, setRiskResults] = useState(null);

  const API_URL = "http://localhost:8000";

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleAuth = async (e, type) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/${type}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Authentication failed");
      
      if (type === 'login') {
        setIsLoggedIn(true);
        setView('form');
      } else {
        showMessage('success', 'Account created! Please log in.');
        setView('login');
      }
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWorkerSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // 1. Save worker details to CSV
      const saveRes = await fetch(`${API_URL}/worker-details`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(workerData)
      });
      if (!saveRes.ok) throw new Error("Failed to save data");

      // 2. Fetch Risk Prediction from the new API
      const riskRes = await fetch(`${API_URL}/evaluate-risk?zone=${workerData.zone}&phone_no=${workerData.phone_no}`);
      const riskData = await riskRes.json();
      
      setRiskResults(riskData);
      setView('dashboard');
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const AlertBanner = () => {
    if (!message.text) return null;
    return (
      <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 p-4 rounded-xl text-sm font-bold shadow-lg transition-all animate-bounce w-11/12 max-w-md text-center ${message.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
        {message.text}
      </div>
    );
  };

  // --- Views ---

  if (isLoggedIn && view === 'dashboard' && riskResults) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md md:max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden md:flex">
          
          {/* Left Side (Desktop) / Top (Mobile) */}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-8 md:p-12 text-white flex flex-col justify-center md:w-2/5">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Zone Analysis</h2>
            <p className="opacity-90 text-lg">{workerData.city} • {workerData.zone}</p>
            <div className="mt-8 bg-white/20 p-4 rounded-xl">
               <p className="text-sm uppercase tracking-wider font-bold opacity-80">Avg Daily Pay</p>
               <p className="text-3xl font-black">₹{riskResults.avg_daily_pay}</p>
            </div>
          </div>
          
          {/* Right Side (Desktop) / Bottom (Mobile) */}
          <div className="p-8 md:p-12 space-y-6 md:w-3/5 flex flex-col justify-center">
            <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex items-center gap-4">
              <div className="bg-orange-200 w-12 h-12 flex items-center justify-center rounded-full text-orange-700 font-bold text-xl">
                {workerData.name.charAt(0) || 'W'}
              </div>
              <div>
                <p className="font-bold text-gray-800 text-lg">{workerData.name}</p>
                <p className="text-sm text-gray-500">{workerData.phone_no}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Risk Level</p>
                <p className={`text-2xl font-black ${riskResults.risk_level === 'High' ? 'text-red-500' : riskResults.risk_level === 'Moderate' ? 'text-orange-500' : 'text-green-500'}`}>
                  {riskResults.risk_level}
                </p>
              </div>
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 flex flex-col items-center justify-center">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Premium</p>
                <p className="text-2xl font-black text-green-600">+ ₹{riskResults.premium}</p>
              </div>
            </div>

            <button onClick={() => setView('form')} className="w-full bg-gray-900 text-white p-4 rounded-xl font-bold text-lg hover:bg-black transition-all shadow-md active:scale-95 mt-4">
              Analyze Another Zone
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoggedIn && view === 'form') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans relative">
        <AlertBanner />
        <div className="w-full max-w-md md:max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden md:flex relative z-10">
          
          {/* Desktop Left Branding */}
          <div className="hidden md:flex md:w-2/5 bg-gray-900 p-12 text-white flex-col justify-between">
            <div>
              <div className="bg-orange-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                <span className="text-3xl font-black">S</span>
              </div>
              <h2 className="text-4xl font-extrabold mb-4">Worker Profile</h2>
              <p className="text-gray-400 text-lg">Enter zone details to calculate weather and traffic risk premiums instantly.</p>
            </div>
          </div>

          <div className="p-8 md:p-12 md:w-3/5">
            <h2 className="text-3xl font-extrabold text-gray-900 md:hidden mb-2">Worker Profile</h2>
            <p className="text-gray-500 font-medium md:hidden mb-6">Verify details to fetch dynamic pricing.</p>
            
            <form onSubmit={handleWorkerSubmit} className="space-y-5">
              <div>
                <input type="text" name="name" required value={workerData.name} onChange={(e) => setWorkerData({...workerData, name: e.target.value})}
                  className="w-full bg-gray-50 rounded-xl border-none p-4 text-gray-800 focus:bg-white focus:ring-2 focus:ring-orange-500 transition-all" placeholder="Full Name" />
              </div>
              <div>
                <input type="tel" name="phone_no" required value={workerData.phone_no} onChange={(e) => setWorkerData({...workerData, phone_no: e.target.value})}
                  className="w-full bg-gray-50 rounded-xl border-none p-4 text-gray-800 focus:bg-white focus:ring-2 focus:ring-orange-500 transition-all" placeholder="Phone Number" />
              </div>
              <div className="flex gap-4">
                <input type="text" name="city" required value={workerData.city} onChange={(e) => setWorkerData({...workerData, city: e.target.value})}
                  className="w-1/2 bg-gray-50 rounded-xl border-none p-4 text-gray-800 focus:bg-white focus:ring-2 focus:ring-orange-500 transition-all" placeholder="City" />
                <input type="text" name="zone" required value={workerData.zone} onChange={(e) => setWorkerData({...workerData, zone: e.target.value})}
                  className="w-1/2 bg-gray-50 rounded-xl border-none p-4 text-gray-800 focus:bg-white focus:ring-2 focus:ring-orange-500 transition-all" placeholder="Zone" />
              </div>

              <button type="submit" disabled={isLoading} className="w-full bg-orange-500 text-white font-bold text-lg p-4 rounded-xl shadow-lg hover:bg-orange-600 active:scale-95 transition-all disabled:opacity-70 mt-4">
                {isLoading ? 'Fetching API...' : 'Analyze Risk'}
              </button>
              
              <button type="button" onClick={() => setIsLoggedIn(false)} className="w-full text-gray-400 font-bold p-3 hover:text-gray-800 transition-colors mt-2">
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans relative">
      <AlertBanner />
      <div className="w-full max-w-md md:max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden md:flex z-10">
        
        {/* Desktop Left Branding */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-orange-400 to-orange-600 p-12 text-white flex-col justify-center items-center text-center">
          <div className="bg-white text-orange-500 w-24 h-24 rounded-3xl shadow-xl flex items-center justify-center mb-8 transform rotate-3">
            <span className="text-5xl font-black">S</span>
          </div>
          <h1 className="text-4xl font-extrabold mb-4">Partner Portal</h1>
          <p className="text-lg opacity-90">Manage your zones, track risk, and maximize your premium earnings.</p>
        </div>

        {/* Form Container */}
        <div className="p-10 md:p-14 md:w-1/2 flex flex-col justify-center">
          <div className="text-center mb-8 md:hidden">
            <div className="bg-gradient-to-br from-orange-400 to-orange-600 w-20 h-20 rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-6 transform rotate-3">
              <span className="text-white text-4xl font-black">S</span>
            </div>
          </div>
          
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-8 text-center md:text-left">
            {view === 'login' ? 'Welcome Back' : 'Join Fleet'}
          </h2>
          
          <form onSubmit={(e) => handleAuth(e, view)} className="space-y-5">
            <input type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-gray-50 rounded-xl border-none p-4 text-gray-800 focus:bg-white focus:ring-2 focus:ring-orange-500 transition-all" placeholder="Username" />
            
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 rounded-xl border-none p-4 text-gray-800 focus:bg-white focus:ring-2 focus:ring-orange-500 transition-all" placeholder="Password" />

            <button type="submit" disabled={isLoading} className="w-full bg-gray-900 text-white font-bold text-lg p-4 rounded-xl shadow-lg hover:bg-black active:scale-95 transition-all disabled:opacity-70 mt-4">
              {isLoading ? 'Connecting...' : (view === 'login' ? 'Secure Login' : 'Create Account')}
            </button>
          </form>

          <div className="mt-8 text-center md:text-left text-sm font-medium text-gray-500">
            {view === 'login' ? "Don't have an account? " : "Already a partner? "}
            <button type="button" onClick={() => setView(view === 'login' ? 'signup' : 'login')} className="text-orange-500 font-bold hover:text-orange-600 transition-colors">
              {view === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}