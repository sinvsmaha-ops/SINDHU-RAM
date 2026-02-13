
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { StorageService } from '../services/storageService';
import { ShieldCheck, User as UserIcon, LogIn, UserPlus, KeyRound, Briefcase } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Form State
  const [empId, setEmpId] = useState('');
  const [pin, setPin] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('OPERATOR');
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const users = StorageService.getUsers();
    // Compare lowercase for ID, direct match for PIN
    const user = users.find(u => u.id.toLowerCase() === empId.toLowerCase() && u.pin === pin);
    
    if (user) {
      // Create session object without exposing PIN strictly in app state if not needed, 
      // but for this simple app we pass the user object.
      const sessionUser: User = { id: user.id, name: user.name, role: user.role };
      StorageService.setSession(sessionUser); // Auto-save session
      onLogin(sessionUser);
    } else {
      setError('Invalid Credentials. Please check ID and PIN.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!empId || !pin || !name) {
        setError("All fields are required.");
        return;
    }

    if (pin.length < 4) {
        setError("PIN must be at least 4 digits.");
        return;
    }

    try {
        StorageService.saveUser({
            id: empId.toLowerCase(),
            name,
            role,
            pin
        });
        setSuccessMsg("Account created! Logging you in...");
        
        // Auto Login after register
        setTimeout(() => {
            const newUser: User = { id: empId.toLowerCase(), name, role };
            StorageService.setSession(newUser);
            onLogin(newUser);
        }, 1000);

    } catch (err: any) {
        setError(err.message || "Failed to create account.");
    }
  };

  const toggleMode = () => {
      setIsRegistering(!isRegistering);
      setError('');
      setSuccessMsg('');
      setEmpId('');
      setPin('');
      setName('');
  };

  return (
    <div className="min-h-screen bg-industrial-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-industrial-800 border border-industrial-700 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-industrial-950 p-8 text-center border-b border-industrial-700">
          <div className="mx-auto w-16 h-16 bg-industrial-800 rounded-full flex items-center justify-center border border-industrial-600 mb-4 shadow-lg">
            <ShieldCheck className="w-8 h-8 text-industrial-accent" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">BrakeSpec SPC</h1>
          <p className="text-industrial-500 text-sm mt-1">
              {isRegistering ? "Create New Operator Profile" : "Secure Industrial Access"}
          </p>
        </div>

        <form onSubmit={isRegistering ? handleRegister : handleLogin} className="p-8 space-y-5">
          
          {/* Registration Extra Fields */}
          {isRegistering && (
            <div className="space-y-5 animate-in slide-in-from-top-4 fade-in">
                <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase tracking-wider mb-2">Full Name</label>
                    <div className="relative">
                    <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-industrial-600" />
                    <input 
                        type="text" 
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full bg-industrial-900 border border-industrial-600 rounded-lg py-3 pl-10 pr-4 text-white focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent outline-none transition-all"
                        placeholder="e.g. John Doe"
                    />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-industrial-400 uppercase tracking-wider mb-2">System Role</label>
                    <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-industrial-600" />
                    <select 
                        value={role}
                        onChange={e => setRole(e.target.value as UserRole)}
                        className="w-full bg-industrial-900 border border-industrial-600 rounded-lg py-3 pl-10 pr-4 text-white focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent outline-none transition-all appearance-none"
                    >
                        <option value="OPERATOR">Line Operator</option>
                        <option value="ADMIN">Shift Supervisor (Admin)</option>
                    </select>
                    </div>
                </div>
            </div>
          )}

          {/* Common Fields */}
          <div>
            <label className="block text-xs font-bold text-industrial-400 uppercase tracking-wider mb-2">Employee ID</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-industrial-600" />
              <input 
                type="text" 
                value={empId}
                onChange={e => setEmpId(e.target.value)}
                className="w-full bg-industrial-900 border border-industrial-600 rounded-lg py-3 pl-10 pr-4 text-white focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent outline-none transition-all"
                placeholder="e.g. op-01"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-industrial-400 uppercase tracking-wider mb-2">Access PIN</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-industrial-600" />
              <input 
                type="password" 
                value={pin}
                onChange={e => setPin(e.target.value)}
                className="w-full bg-industrial-900 border border-industrial-600 rounded-lg py-3 pl-10 pr-4 text-white focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent outline-none transition-all"
                placeholder="••••"
              />
            </div>
          </div>

          {error && (
            <div className="text-industrial-danger text-sm font-bold text-center bg-red-900/20 py-2 rounded animate-pulse">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="text-industrial-success text-sm font-bold text-center bg-green-900/20 py-2 rounded">
              {successMsg}
            </div>
          )}

          <button 
            type="submit"
            className={`w-full font-bold py-4 rounded-lg shadow-lg transition-all hover:scale-[1.02] active:scale-95 text-white ${isRegistering ? 'bg-industrial-success hover:bg-green-600' : 'bg-industrial-accent hover:bg-blue-600'}`}
          >
            {isRegistering ? 'CREATE ACCOUNT' : 'AUTHENTICATE'}
          </button>
          
          <div className="pt-4 border-t border-industrial-700 flex flex-col gap-2 text-center">
            <button 
                type="button" 
                onClick={toggleMode}
                className="text-xs text-industrial-500 hover:text-white transition-colors underline decoration-dotted underline-offset-4"
            >
                {isRegistering ? "Already have an ID? Login here" : "New User? Create Account"}
            </button>
            {!isRegistering && (
                <div className="text-[10px] text-industrial-600 mt-2">
                    Default: ID "admin" or "op", PIN "1234"
                </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginScreen;
