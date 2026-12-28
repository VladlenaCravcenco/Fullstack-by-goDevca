import { createContextId } from '@builder.io/qwik';

export type AdminState = {
  access: 'checking' | 'signed-out' | 'forbidden' | 'failed' | 'ready';
  email: string;
};
export const AdminContext = createContextId<AdminState>('godevca.admin');
