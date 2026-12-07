import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthUser } from '../types';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  selectedCity: string;
  darkMode: boolean;
}

const saved = (() => {
  try {
    const raw = localStorage.getItem('drivehub_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    accessToken: saved?.accessToken || null,
    refreshToken: saved?.refreshToken || null,
    user: saved?.user || null,
    selectedCity: 'All Cities',
    darkMode: false,
  } as AuthState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ accessToken: string; refreshToken: string; user: AuthUser }>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;
      localStorage.setItem('drivehub_auth', JSON.stringify(action.payload));
    },
    logout(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      localStorage.removeItem('drivehub_auth');
    },
    setSelectedCity(state, action: PayloadAction<string>) {
      state.selectedCity = action.payload;
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
  },
});

export const { setCredentials, logout, setSelectedCity, toggleDarkMode } = authSlice.actions;
export default authSlice.reducer;
