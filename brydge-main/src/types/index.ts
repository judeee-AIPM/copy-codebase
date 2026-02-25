export type StepProps<T = Record<string, any>> = {
  onNext: (data?: Partial<T>) => void;
  onPrevious: (data?: Partial<T>) => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  initialData?: T;
  goTo?: (index: number) => void;
  resetState?: () => void;
};

export type ModalProps = {
  isOpen: boolean;
  toggleOpen: (value: boolean) => void;
};

export type StatusProps = 'idle' | 'success' | 'error';
