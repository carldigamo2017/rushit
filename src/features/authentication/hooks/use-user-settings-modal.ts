import { create } from "zustand";

type UserSettingsModalStore = {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
};

// "(set) => ({})" - immediate return.
export const useUserSettingsModal = create<UserSettingsModalStore>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));
