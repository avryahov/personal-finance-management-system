import { QueryProvider } from "../../query-provider";

export function AppProviders({ children }) {
  return <QueryProvider>{children}</QueryProvider>;
}
