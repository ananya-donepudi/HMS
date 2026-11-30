import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Zap, BrainCircuit, Eye, EyeOff, Lock, LogIn, Loader2, ArrowRight, Fingerprint } from 'lucide-react';
import { Button } from '@/src/components/ui/button';

export function Login() {
  const navigate = useNavigate();

  // State
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isBiometricScanning, setIsBiometricScanning] = useState(false);
  const [error, setError] = useState('');

  const authenticateUser = () => {
    const id = loginId.trim().toUpperCase();
    if (id.startsWith('OP') || id.startsWith('DROP')) {
      localStorage.setItem('doctorLoginType', 'OP');
      localStorage.setItem('doctorLoginId', id);
      navigate('/doctor', { replace: true });
    } else if (id.startsWith('IP') || id.startsWith('DRIP')) {
      localStorage.setItem('doctorLoginType', 'IP');
      localStorage.setItem('doctorLoginId', id);
      navigate('/doctor', { replace: true });
    } else if (id.startsWith('NR')) {
      navigate('/nurse', { replace: true });
    } else if (id.startsWith('MR')) {
      navigate('/patient', { replace: true });
    }
  };

  const validateLoginId = () => {
    const id = loginId.trim().toUpperCase();
    if (
      !id.startsWith('OP') &&
      !id.startsWith('IP') &&
      !id.startsWith('DROP') &&
      !id.startsWith('DRIP') &&
      !id.startsWith('NR') &&
      !id.startsWith('MR')
    ) {
      setError('Invalid Login ID prefix. Must start with OP, IP, NR, or MR.');
      return false;
    }
    return true;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginId || !password) {
      setError('Please enter both login ID and password.');
      return;
    }

    if (!validateLoginId()) return;

    setError('');
    setIsLoading(true);

    // Simulate network delay
    setTimeout(() => {
      setIsLoading(false);
      authenticateUser();
    }, 1500);
  };

  const handleBiometricLogin = () => {
    if (!loginId) {
      setError('Please enter your Login ID for biometric authentication.');
      return;
    }
    if (!validateLoginId()) return;

    setError('');
    setIsBiometricScanning(true);
    // Simulate biometric scan
    setTimeout(() => {
      setIsBiometricScanning(false);
      authenticateUser();
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 font-sans">
      
      {/* LEFT PANEL - Branding (Hidden on mobile, 50% width on desktop) */}
      <div className="hidden md:flex w-1/2 bg-teal-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Background decorative blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
          <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-teal-500 blur-[100px]" />
          <div className="absolute bottom-[10%] right-[10%] w-[50%] h-[50%] rounded-full bg-blue-500 blur-[100px]" />
        </div>

        <div className="relative z-10 flex items-center space-x-3 mt-4">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-teal-900 font-black text-2xl shadow-lg">
            H
          </div>
          <span className="text-2xl font-bold tracking-tight">Smart Hospital System</span>
        </div>

        <div className="relative z-10 max-w-lg mt-12">
          <h1 className="text-5xl font-black leading-[1.1] mb-6">
            Seamless care.<br />Smarter hospitals.
          </h1>
          <p className="text-teal-100/80 text-lg mb-12">
            Experience the next generation of healthcare management. Streamline operations, enhance patient care, and empower your staff with our intelligent platform.
          </p>

          <div className="space-y-6">
            <div className="flex items-center space-x-4 text-teal-50 hover:text-white transition-colors">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm shadow-inner overflow-hidden border border-white/5">
                 <BrainCircuit className="w-6 h-6 text-teal-300" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">AI-Powered Care</h3>
                <p className="text-sm text-teal-200/70">Predictive insights and smart assistants.</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-teal-50 hover:text-white transition-colors">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm shadow-inner overflow-hidden border border-white/5">
                 <ShieldCheck className="w-6 h-6 text-teal-300" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Secure Records</h3>
                <p className="text-sm text-teal-200/70">Enterprise-grade encryption for all data.</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-teal-50 hover:text-white transition-colors">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-sm shadow-inner overflow-hidden border border-white/5">
                 <Zap className="w-6 h-6 text-teal-300" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Fast Workflows</h3>
                <p className="text-sm text-teal-200/70">Optimized UI for rapid data entry and access.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-teal-300/50 text-sm pb-4">
          © {new Date().getFullYear()} Smart Hospital System. All rights reserved.
        </div>
      </div>

      {/* RIGHT PANEL - Form */}
      <div className="w-full md:w-1/2 min-h-screen flex flex-col items-center justify-center p-6 sm:p-12 py-12 md:py-0 relative">
        {isBiometricScanning && (
          <div className="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center transition-all duration-300 rounded-l-3xl md:rounded-none">
            <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mb-6 shadow-inner border border-teal-100">
              <Fingerprint className="w-12 h-12 text-teal-600 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Scanning Biometrics</h3>
            <p className="text-sm text-slate-500 mt-2">Please place your finger on the sensor</p>
          </div>
        )}
        
        {/* Mobile Header & Buttons (Only visible on small screens) */}
        <div className="md:hidden flex flex-col items-center w-full max-w-md text-center mt-8 mb-4">
          <div className="w-14 h-14 bg-teal-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg mb-4">
            H
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Smart Hospital System</h1>
        </div>

        <div className="w-full max-w-md bg-white rounded-2xl md:shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 sm:p-10 relative overflow-hidden transition-all duration-500 mt-4 md:mt-0 animate-in fade-in zoom-in-95 duration-300">
          
          {/* Animated Form Container */}
          <div className={`transition-all duration-500 transform translate-x-0 opacity-100 flex flex-col`}>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">Welcome 👋</h2>
              <p className="text-slate-500 text-sm mt-1">Please enter your details to sign in.</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div className="bg-red-50 text-red-600 border border-red-100 p-3 rounded-xl text-sm flex items-center">
                  <span className="w-1 h-1 bg-red-600 rounded-full mr-2" />
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Login ID</label>
                <div className="relative group">
                  <LogIn className={`w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-red-400' : 'text-slate-400 group-focus-within:text-teal-600'}`} />
                  <input 
                    type="text" 
                    placeholder="e.g. OP001, IP001, NR001, MR001" 
                    required
                    autoFocus
                    className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white outline-none transition-all ${
                      error ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10'
                    }`}
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">Password</label>
                <div className="relative group">
                  <Lock className={`w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-red-400' : 'text-slate-400 group-focus-within:text-teal-600'}`} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Enter your password" 
                    required
                    className={`w-full pl-10 pr-10 py-3 bg-slate-50 border rounded-xl text-sm focus:bg-white outline-none transition-all ${
                      error ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10' : 'border-slate-200 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10'
                    }`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 accent-teal-600" />
                  <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">Remember me</span>
                </label>
                <button type="button" className="text-sm font-medium text-teal-600 hover:text-teal-800 transition-colors">
                  Forgot Password?
                </button>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-teal-600 hover:bg-teal-700 h-12 text-[15px] font-semibold rounded-xl shadow-[0_4px_14px_0_rgb(13,148,136,0.39)] hover:shadow-[0_6px_20px_rgba(13,148,136,0.23)] hover:-translate-y-[1px] transition-all"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In'}
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-slate-500">Or</span>
                </div>
              </div>

              <button 
                type="button" 
                onClick={handleBiometricLogin}
                className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-[15px] font-semibold text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-slate-100"
              >
                <Fingerprint className="w-5 h-5 mr-2 text-teal-600" />
                Biometric Login
              </button>
            </form>
          </div>
        </div>

        {/* Demo Helper Text */}
        <div className="mt-8 text-center text-xs text-slate-500 max-w-md rounded-xl border border-slate-200 bg-white/80 p-3.5 backdrop-blur-sm shadow-sm md:hidden lg:block relative z-10 transition-opacity">
          <p className="font-semibold mb-2 text-slate-600">Demo Accounts (Click to auto-fill, any password works):</p>
          <div className="flex flex-wrap gap-1.5 justify-center">
            <button
              type="button"
              onClick={() => { setLoginId('OP001'); setPassword('password'); setError(''); }}
              className="font-mono bg-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 border border-slate-200 px-2 py-1 rounded-md text-slate-700 text-xs transition-colors cursor-pointer"
              title="Doctor Outpatient (OP001)"
            >
              <span className="font-bold text-teal-700">OP001</span> (Doctor OP)
            </button>
            <button
              type="button"
              onClick={() => { setLoginId('IP001'); setPassword('password'); setError(''); }}
              className="font-mono bg-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 border border-slate-200 px-2 py-1 rounded-md text-slate-700 text-xs transition-colors cursor-pointer"
              title="Doctor Inpatient (IP001)"
            >
              <span className="font-bold text-teal-700">IP001</span> (Doctor IP)
            </button>
            <button
              type="button"
              onClick={() => { setLoginId('NR001'); setPassword('password'); setError(''); }}
              className="font-mono bg-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 border border-slate-200 px-2 py-1 rounded-md text-slate-700 text-xs transition-colors cursor-pointer"
              title="Nurse (NR001)"
            >
              <span className="font-bold text-teal-700">NR001</span> (Nurse)
            </button>
            <button
              type="button"
              onClick={() => { setLoginId('MR001'); setPassword('password'); setError(''); }}
              className="font-mono bg-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 border border-slate-200 px-2 py-1 rounded-md text-slate-700 text-xs transition-colors cursor-pointer"
              title="Patient (MR001)"
            >
              <span className="font-bold text-teal-700">MR001</span> (Patient)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
