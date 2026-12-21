import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { profileService } from '@/core/api/persistenceService';
import type { SavedAddress } from '@/shared/types/contracts';

export interface ProfileState {
  savedAddresses: SavedAddress[];
  activeUserId: string;
}

const initialState: ProfileState = {
  savedAddresses: profileService.getAddresses('guest'),
  activeUserId: 'guest',
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    loadAddressesForUser(state, action: PayloadAction<string>) {
      const userId = action.payload || 'guest';
      state.activeUserId = userId;
      state.savedAddresses = profileService.getAddresses(userId);
    },
    addSavedAddress(state, action: PayloadAction<Omit<SavedAddress, 'id'>>) {
      const next = [...state.savedAddresses, { id: Date.now(), ...action.payload }];
      state.savedAddresses = profileService.saveAddresses(state.activeUserId, next);
    },
    removeSavedAddress(state, action: PayloadAction<number>) {
      const next = state.savedAddresses.filter((a) => a.id !== action.payload);
      state.savedAddresses = profileService.saveAddresses(state.activeUserId, next);
    },
  },
});

export const { loadAddressesForUser, addSavedAddress, removeSavedAddress } = profileSlice.actions;
export const selectSavedAddresses = (state: { profile: ProfileState }): SavedAddress[] =>
  state.profile.savedAddresses;
export default profileSlice.reducer;
