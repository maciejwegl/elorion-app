import { combineReducers, configureStore } from "@reduxjs/toolkit";
import transferReducer from "../features/operations/transfer/transferSlice";

const operationsReducer = combineReducers({
  transfer: transferReducer,
});

export function rootReducer(state = {}) {
  return state;
}

export const store = configureStore({
  reducer: {
    operations: operationsReducer,
  },
});

// App state type
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
