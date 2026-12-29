import { useEffect, useState } from "react";

export function useFetch(fetcher, errorMessage) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;

    fetcher()
      .then((result) => {
        if (!active) return;
        setData(result);
        setError("");
      })
      .catch(() => active && setError(errorMessage))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [fetcher, errorMessage, version]);

  const reload = () => {
    setLoading(true);
    setVersion((v) => v + 1);
  };

  return { data, loading, error, reload };
}
