import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import navigationReducer from '../reducers/navigationReducer';
import { watchNavigationSaga } from '../sagas/navigationSaga';

const sagaMiddleware = createSagaMiddleware();
export const store = configureStore({
    reducer: {
        navigation: navigationReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
        thunk: false,
        serializableCheck: false,
    }).concat(sagaMiddleware),
});

sagaMiddleware.run(watchNavigationSaga);
