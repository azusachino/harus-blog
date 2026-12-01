import type { en } from './en';

// The English catalog defines the shape: adding a key there fails the build in
// zh and ja until they carry it too, and no hand-written interface drifts.
export type UiCopy = typeof en;
