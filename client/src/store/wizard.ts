import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Step1Data {
  purpose: string;
  amount: number;
  repayDate: string;
}
export interface Step2Data {
  fullName: string;
  dateOfBirth: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zip: string;
}
export interface Step3Data {
  ssnLast4: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  phoneVerified: boolean;
}
export interface Step4Data {
  plaidItemId: string;
  bankName: string;
  accountMask: string;
  cardToken: string;
  cardBrand: string;
  cardLast4: string;
  creditScore: number | null;
}

interface WizardState {
  applicationId: string | null;
  step: number; // current step 1–4
  maxStepReached: number;
  step1: Partial<Step1Data>;
  step2: Partial<Step2Data>;
  step3: Partial<Step3Data>;
  step4: Partial<Step4Data>;
  setApplicationId: (id: string) => void;
  goToStep: (n: number) => void;
  saveStep: (n: 1 | 2 | 3 | 4, data: Partial<Step1Data | Step2Data | Step3Data | Step4Data>) => void;
  reset: () => void;
}

const initial = {
  applicationId: null,
  step: 1,
  maxStepReached: 1,
  step1: { amount: 250 } as Partial<Step1Data>,
  step2: {},
  step3: {},
  step4: {},
};

export const useWizard = create<WizardState>()(
  persist(
    (set) => ({
      ...initial,
      setApplicationId: (id) => set({ applicationId: id }),
      goToStep: (n) =>
        set((s) => ({ step: Math.min(Math.max(1, n), 4), maxStepReached: Math.max(s.maxStepReached, n) })),
      saveStep: (n, data) =>
        set((s) => ({ [`step${n}`]: { ...s[`step${n}` as const], ...data } }) as Partial<WizardState>),
      reset: () => set({ ...initial }),
    }),
    { name: 'fc-wizard' }
  )
);
