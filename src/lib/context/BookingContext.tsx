'use client';

import {
  createContext,
  useCallback,
  useState,
  type ReactNode,
} from 'react';

interface BookingContextValue {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

export const BookingContext = createContext<BookingContextValue | undefined>(
  undefined,
);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  return (
    <BookingContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
    </BookingContext.Provider>
  );
}
