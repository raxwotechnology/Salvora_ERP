import { useEffect, useState } from "react";
import { api, errMsg } from "@/lib/client-api";

/** Loads JSON from the API once. Returns { data, error }; both are null while loading. */
export function useApi(url) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    api(url)
      .then((data) => live && setState({ data, error: null }))
      .catch((e) => live && setState({ data: null, error: errMsg(e) }));
    return () => {
      live = false;
    };
  }, [url]);
  return state;
}
