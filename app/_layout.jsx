import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { fetchNavigationDataRequest } from '../actions/navigationActions';
import { store } from '../store';
function AppNavigator() {
    useEffect(() => {
        // Fetch campus data when the app starts.
        store.dispatch(fetchNavigationDataRequest());
    }, []);
    return <Stack screenOptions={{ headerShown: false }}/>;
}
export default function RootLayout() {
    return (<Provider store={store}>
      <AppNavigator />
    </Provider>);
}
