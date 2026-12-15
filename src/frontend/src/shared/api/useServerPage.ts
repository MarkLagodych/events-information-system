import type { PageParams, PageResult } from "./types.ts";
import { useState, useEffect, useCallback } from "react";
import { getErrorMessage } from "../lib/errors.ts";

export function useServerPage<T>(
    fetcher: (params: PageParams) => Promise<PageResult<T>>,
    pageSize = 10,
    enabled = true,
) {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<PageResult<T>>({
        items: [],
        page: 1,
        totalPages: 1,
        totalItems: 0,
    });
    const [error, setError] = useState("");
    const [reloadTick, setReloadTick] = useState(0);
    const [settledKey, setSettledKey] = useState("");
    const requestKey = `${page}:${pageSize}:${reloadTick}`;
    const loading = enabled && settledKey !== requestKey;

    useEffect(() => {
        if (!enabled) return;
        let active = true;
        fetcher({ page, pageSize })
            .then((result) => {
                if (!active) return;
                setData(result);
                setError("");
                if (result.page !== page) setPage(result.page);
            })
            .catch((err: unknown) => {
                if (active) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (active) setSettledKey(`${page}:${pageSize}:${reloadTick}`);
            });

        return () => {
            active = false;
        };
    }, [enabled, fetcher, page, pageSize, reloadTick]);

    return {
        ...data,
        page,
        setPage,
        loading,
        error,
        reload: useCallback(() => setReloadTick((n) => n + 1), []),
    };
}
