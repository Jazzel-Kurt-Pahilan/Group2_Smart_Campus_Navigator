# JavaScript conversion notes

This project was converted from TypeScript to JavaScript using the TypeScript compiler transpiler.

- `.ts` files were converted to `.js`.
- `.tsx` files were converted to `.jsx`.
- Type annotations and compile-time-only TypeScript declarations were removed.
- JSX was preserved for Expo/Metro to transform during bundling.
- TypeScript-only configuration and type declaration files were removed.
- Runtime application logic, assets, Expo configuration, and dependencies were retained.

## Run the project

1. Install Node.js (use the version supported by your Expo SDK).
2. Run `npm install`.
3. Ensure your local `.env` has the required `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` values.
4. Run `npx expo start`.

## Important

The source conversion does not prove that every screen works at runtime. Test Android/iOS/web builds and the navigation/data flows after installing dependencies. Keep `.env` private; do not commit it or share its credentials publicly.
