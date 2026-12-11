
import { createAction } from '@reduxjs/toolkit';
import type { BuildingRecord } from '../services/navigationService';
import type { WalkwayEdge, WalkwayNode } from '../types/navigation';

export type NavigationData = {
  buildings: BuildingRecord[];
  nodes: WalkwayNode[];
  edges: WalkwayEdge[];
};

export const fetchNavigationDataRequest =
  createAction('navigation/fetchNavigationDataRequest');

export const fetchNavigationDataSuccess =
  createAction<NavigationData>('navigation/fetchNavigationDataSuccess');

export const fetchNavigationDataFailure =
  createAction<string>('navigation/fetchNavigationDataFailure');
