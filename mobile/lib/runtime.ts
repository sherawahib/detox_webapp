import Constants, { ExecutionEnvironment } from "expo-constants";

/** True when running inside the Expo Go client (no custom native modules). */
export function isExpoGo() {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}
