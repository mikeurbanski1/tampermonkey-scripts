import { ActivityUpdater } from './ActivityUpdater';

export const updaters = [new ActivityUpdater()].sort((a, b) => a.order - b.order);
