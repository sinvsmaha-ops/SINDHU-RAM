import { Part, Measurement, User } from '../types';

const KEYS = {
  USERS: 'brake_spec_users',
  PARTS: 'brake_spec_parts',
  MEASUREMENTS: 'brake_spec_measurements',
  SESSION: 'brake_spec_active_session'
};

// Internal type for storage including PIN
type StoredUser = User & { pin: string };

// Default Seed Data
const DEFAULT_USERS: StoredUser[] = [
  { id: 'admin', name: 'Chief Engineer', role: 'ADMIN', pin: '1234' }, // Added PIN to type for internal storage logic
  { id: 'op', name: 'Line Operator 01', role: 'OPERATOR', pin: '1234' }
];

const DEFAULT_PARTS: Part[] = [
  { id: '1', name: 'Rotor-Disc-Front-A4', nominal: 24.000, usl: 24.050, lsl: 23.950, subgroupSize: 5, unit: 'mm', alertThreshold: 1.33, targetMean: 24.000 },
  { id: '2', name: 'Caliper-Piston-Housing', nominal: 45.500, usl: 45.520, lsl: 45.480, subgroupSize: 5, unit: 'mm', alertThreshold: 1.33 },
];

export const StorageService = {
  // --- USERS ---
  getUsers: (): StoredUser[] => {
    const stored = localStorage.getItem(KEYS.USERS);
    if (!stored) {
      localStorage.setItem(KEYS.USERS, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    return JSON.parse(stored);
  },

  saveUser: (newUser: StoredUser) => {
    const users = StorageService.getUsers();
    // Check if ID exists
    if (users.find(u => u.id === newUser.id)) {
      throw new Error("User ID already exists");
    }
    const updated = [...users, newUser];
    localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
    return updated;
  },

  // --- PARTS ---
  getParts: (): Part[] => {
    const stored = localStorage.getItem(KEYS.PARTS);
    if (!stored) {
      localStorage.setItem(KEYS.PARTS, JSON.stringify(DEFAULT_PARTS));
      return DEFAULT_PARTS;
    }
    return JSON.parse(stored);
  },

  saveParts: (parts: Part[]) => {
    localStorage.setItem(KEYS.PARTS, JSON.stringify(parts));
  },

  // --- MEASUREMENTS ---
  getMeasurements: (): Measurement[] => {
    const stored = localStorage.getItem(KEYS.MEASUREMENTS);
    return stored ? JSON.parse(stored) : [];
  },

  saveMeasurements: (measurements: Measurement[]) => {
    localStorage.setItem(KEYS.MEASUREMENTS, JSON.stringify(measurements));
  },

  // --- SESSION ---
  // Keeps user logged in on refresh
  getSession: (): User | null => {
    const stored = localStorage.getItem(KEYS.SESSION);
    return stored ? JSON.parse(stored) : null;
  },

  setSession: (user: User | null) => {
    if (user) {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.SESSION);
    }
  },

  clearAll: () => {
      localStorage.clear();
      window.location.reload();
  }
};