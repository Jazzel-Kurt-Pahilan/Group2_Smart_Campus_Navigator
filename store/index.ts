
import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';

import navigationReducer from '../reducers/navigationReducer';
import { watchNavigationSaga } from '../sagas/navigationSaga';

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: {
    navigation: navigationReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: false,
      serializableCheck: false,
    }).concat(sagaMiddleware),
});

// Start watching for navigation actions.
sagaMiddleware.run(watchNavigationSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

