import axios from 'axios';
import { all, call, put, takeLatest } from 'redux-saga/effects';

import {
  fetchNavigationDataFailure,
  fetchNavigationDataRequest,
  fetchNavigationDataSuccess,
} from '../actions/navigationActions';

import {
  fetchBuildings,
  fetchWalkwayEdges,
  fetchWalkwayNodes,
} from '../services/navigationService';

import type {
  BuildingRecord,
} from '../services/navigationService';

import type {
  WalkwayEdge,
  WalkwayNode,
} from '../types/navigation';

function* fetchNavigationDataSaga(): Generator<
  any,
  void,
  [BuildingRecord[], WalkwayNode[], WalkwayEdge[]]
> {
  try {
    const [buildings, nodes, edges] = yield all([
      call(fetchBuildings),
      call(fetchWalkwayNodes),
      call(fetchWalkwayEdges),
    ]);

    yield put(
      fetchNavigationDataSuccess({
        buildings,
        nodes,
        edges,
      })
    );
  } catch (error) {
  if (axios.isAxiosError(error)) {
    console.log('SUPABASE STATUS:', error.response?.status);
    console.log(
      'SUPABASE ERROR DETAILS:',
      JSON.stringify(error.response?.data, null, 2)
    );
  } else {
    console.log('UNKNOWN ERROR:', error);
  }

  const message = axios.isAxiosError(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : 'Failed to fetch campus data.';

  yield put(fetchNavigationDataFailure(message));
}
}

export function* watchNavigationSaga(): Generator {
  yield takeLatest(
    fetchNavigationDataRequest.type,
    fetchNavigationDataSaga
  );
}
