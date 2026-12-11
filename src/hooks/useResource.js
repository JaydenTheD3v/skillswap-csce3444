import { useEffect, useState } from 'react';

export default function useResource(load, key, refresh = 0, keepPrevious = false) {
  const [state, setState] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => load(key)).then(
      (data) => { if (active) setState({ load, key, refresh, data }); },
      (error) => {
        if (active) setState((previous) => ({
          load, key, refresh, error,
          data: keepPrevious && previous?.load === load && previous.key === key ? previous.data : undefined,
        }));
      },
    );
    return () => { active = false; };
  }, [load, key, refresh, keepPrevious]);

  if (state?.load !== load || state.key !== key) return { loading: true };
  if (state.refresh !== refresh) return { loading: true, data: keepPrevious ? state.data : undefined };
  if (keepPrevious && state.error) return { data: state.data, error: state.error };

  return state;
}
