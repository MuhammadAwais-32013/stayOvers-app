
import { MOCK_USERS, MOCK_PROPERTIES, MOCK_BLOGS } from '@/lib/mockData';

const DELAY = 800; // Simulate network latency
const MOCK_DATA_VERSION = '3'; // Increment this when mock data is updated

// Helper to simulate async API calls
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Initialize LocalStorage with Mock Data if empty (Client-Side Only)
const initializeStorage = () => {
  if (typeof window === 'undefined') return; // Skip on server

  // Check version to force reinit when mock data changes
  const currentVersion = localStorage.getItem('stayovers_version');
  const needsReinit = currentVersion !== MOCK_DATA_VERSION;

  if (needsReinit) {
    // Clear old data and reinitialize with updated mock data
    localStorage.removeItem('stayovers_users');
    localStorage.removeItem('stayovers_properties');
    localStorage.removeItem('stayovers_blogs');
    localStorage.removeItem('stayovers_bookings');
    localStorage.setItem('stayovers_version', MOCK_DATA_VERSION);
  }

  if (!localStorage.getItem('stayovers_users')) {
    localStorage.setItem('stayovers_users', JSON.stringify(MOCK_USERS));
  }
  if (!localStorage.getItem('stayovers_properties')) {
    localStorage.setItem('stayovers_properties', JSON.stringify(MOCK_PROPERTIES));
  }
  if (!localStorage.getItem('stayovers_blogs')) {
    localStorage.setItem('stayovers_blogs', JSON.stringify(MOCK_BLOGS));
  }
  if (!localStorage.getItem('stayovers_bookings')) {
    localStorage.setItem('stayovers_bookings', JSON.stringify([]));
  }
};

// Only initialize on client
if (typeof window !== 'undefined') {
  initializeStorage();
}

export const api = {
  auth: {
    login: async (email, password) => {
      await delay(DELAY);
      const users = JSON.parse(localStorage.getItem('stayovers_users'));
      const user = users.find((u) => u.email === email && u.password === password);
      if (user) {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
      throw new Error('Invalid email or password');
    },
    register: async (userData) => {
      await delay(DELAY);
      const users = JSON.parse(localStorage.getItem('stayovers_users'));
      if (users.find((u) => u.email === userData.email)) {
        throw new Error('Email already exists');
      }
      const newUser = { ...userData, id: `u${Date.now()}`, verification_status: 'pending' };
      users.push(newUser);
      localStorage.setItem('stayovers_users', JSON.stringify(users));
      const { password, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    },
    updateProfile: async (id, updates) => {
      await delay(DELAY);
      const users = JSON.parse(localStorage.getItem('stayovers_users'));
      const index = users.findIndex(u => u.id === id);
      if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        localStorage.setItem('stayovers_users', JSON.stringify(users));
        const { password, ...userWithoutPassword } = users[index];
        return userWithoutPassword;
      }
      throw new Error('User not found');
    }
  },
  properties: {
    getAll: async () => {
      await delay(DELAY);
      return JSON.parse(localStorage.getItem('stayovers_properties'));
    },
    search: async (filters) => {
      await delay(DELAY);
      const properties = JSON.parse(localStorage.getItem('stayovers_properties'));
      return properties.filter((p) => {
        // Location Filter
        if (filters.location && !p.location.toLowerCase().includes(filters.location.toLowerCase())) return false;

        // Category Filter
        if (filters.category && p.category !== filters.category) return false;

        // Capacity Filter
        const requiredGuests = (parseInt(filters.adults) || 0) + (parseInt(filters.children) || 0);
        if (requiredGuests > 0 && p.guests_capacity < requiredGuests) return false;

        // Price Filter
        if (filters.minPrice && p.price < filters.minPrice) return false;
        if (filters.maxPrice && p.price > filters.maxPrice) return false;

        return true;
      });
    },
    getById: async (id) => {
      await delay(DELAY);
      const properties = JSON.parse(localStorage.getItem('stayovers_properties'));
      return properties.find(p => p.id === id);
    }
  },
  blogs: {
    getAll: async () => {
      await delay(DELAY);
      return JSON.parse(localStorage.getItem('stayovers_blogs'));
    }
  },
  bookings: {
    create: async (bookingData) => {
      await delay(DELAY);
      const bookings = JSON.parse(localStorage.getItem('stayovers_bookings'));
      const newBooking = {
        id: `bk${Date.now()}`,
        ...bookingData,
        status: 'pending',
        created_at: new Date().toISOString()
      };
      bookings.push(newBooking);
      localStorage.setItem('stayovers_bookings', JSON.stringify(bookings));
      return newBooking;
    },
    getByUser: async (userId) => {
      await delay(DELAY);
      const bookings = JSON.parse(localStorage.getItem('stayovers_bookings'));
      return bookings.filter(b => b.userId === userId);
    }
  }
};
