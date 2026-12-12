import { createAction } from '@reduxjs/toolkit';
export const fetchNavigationDataRequest = createAction('navigation/fetchNavigationDataRequest');
export const fetchNavigationDataSuccess = createAction('navigation/fetchNavigationDataSuccess');
export const fetchNavigationDataFailure = createAction('navigation/fetchNavigationDataFailure');
