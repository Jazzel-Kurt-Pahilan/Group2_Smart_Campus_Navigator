
import {
    useDispatch,
    useSelector,
    type TypedUseSelectorHook,
} from 'react-redux';

import type { AppDispatch, RootState } from './index';

// Typed dispatch for Redux actions
export const useAppDispatch: () => AppDispatch = useDispatch;

// Typed selector for accessing Redux state
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
