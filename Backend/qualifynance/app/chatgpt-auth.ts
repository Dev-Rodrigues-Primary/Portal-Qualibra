import { AsyncLocalStorage } from 'node:async_hooks';

export type PortalUser = {
  userId: string;
  email: string;
  displayName: string;
  fullName: string | null;
};

export const requestUser =
  new AsyncLocalStorage<PortalUser | null>();

export async function getChatGPTUser() {
  return requestUser.getStore() ?? null;
}