import { createReducer } from '@reduxjs/toolkit';
import { fetchNavigationDataFailure, fetchNavigationDataRequest, fetchNavigationDataSuccess, } from '../actions/navigationActions';
const initialState = {
    buildings: [],
    nodes: [],
    edges: [],
    loading: false,
    error: null,
};
const navigationReducer = createReducer(initialState, (builder) => {
    builder
        .addCase(fetchNavigationDataRequest, (state) => {
        state.loading = true;
        state.error = null;
    })
        .addCase(fetchNavigationDataSuccess, (state, action) => {
        state.buildings = action.payload.buildings;
        state.nodes = action.payload.nodes;
        state.edges = action.payload.edges;
        state.loading = false;
        state.error = null;
    })
        .addCase(fetchNavigationDataFailure, (state, action) => {
        state.loading = false;
        state.error = action.payload;
    });
});
export default navigationReducer;
