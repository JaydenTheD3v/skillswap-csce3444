import { useEffect, useState } from 'react';

export default function useResource(load, key, refresh = 0) {
  const [state, setState] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => load(key)).then(
      (data) => { if (active) setState({ load, key, refresh, data }); },
      (error) => { if (active) setState({ load, key, refresh, error }); },
    );
    return () => { active = false; };
  }, [load, key, refresh]);

  if (state?.load !== load || state.key !== key || state.refresh !== refresh) return { loading: true };
  return state;
}
