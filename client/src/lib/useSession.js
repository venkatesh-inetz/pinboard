import { useOutletContext } from "react-router-dom";

export function useSession() {
  return useOutletContext();
}

