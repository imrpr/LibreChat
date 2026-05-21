import { atom } from 'recoil';

export const evaluatingMessageId = atom<string | null>({
  key: 'evaluatingMessageId',
  default: null,
});
