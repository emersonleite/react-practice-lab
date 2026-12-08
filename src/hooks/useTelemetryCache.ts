import { useState, useEffect, useCallback, useRef } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

// Cache global em memória e controle de requisições em andamento (deduplicação)
const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

interface UseTelemetryCacheOptions {
  staleTimeMs?: number;
  pollingIntervalMs?: number;
}

/**
 * Hook de Estado Assíncrono e Cache (Stale-While-Revalidate + Deduplication)
 * Demonstra cache e gerenciamento de estado assíncrono para dados de alto volume.
 */
export function useTelemetryCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseTelemetryCacheOptions = {}
) {
  const { staleTimeMs = 5000, pollingIntervalMs = 0 } = options;

  const [data, setData] = useState<T | null>(() => {
    const cached = memoryCache.get(key) as CacheEntry<T> | undefined;
    return cached ? cached.data : null;
  });
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const revalidate = useCallback(
    async (force = false) => {
      const cached = memoryCache.get(key) as CacheEntry<T> | undefined;
      const isFresh = cached && Date.now() - cached.timestamp < staleTimeMs;

      if (isFresh && !force) {
        setData(cached.data);
        return cached.data;
      }

      setIsValidating(true);

      try {
        // Deduplicação: se já existe uma requisição idêntica em andamento, reutiliza a Promise
        let requestPromise = inFlightRequests.get(key) as Promise<T> | undefined;

        if (!requestPromise) {
          requestPromise = fetcherRef.current().finally(() => {
            inFlightRequests.delete(key);
          });
          inFlightRequests.set(key, requestPromise);
        }

        const freshData = await requestPromise;
        memoryCache.set(key, { data: freshData, timestamp: Date.now() });
        setData(freshData);
        setError(null);
        return freshData;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Falha ao buscar telemetria'));
        throw err;
      } finally {
        setIsValidating(false);
      }
    },
    [key, staleTimeMs]
  );

  useEffect(() => {
    revalidate();

    if (pollingIntervalMs > 0) {
      const id = setInterval(() => {
        // Pausa polling se a aba estiver oculta (economia de bateria e rede)
        if (document.visibilityState === 'visible') {
          revalidate(true);
        }
      }, pollingIntervalMs);

      return () => clearInterval(id);
    }
  }, [revalidate, pollingIntervalMs]);

  return { data, isValidating, error, mutate: () => revalidate(true) };
}
