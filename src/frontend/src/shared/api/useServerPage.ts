import type { PageParams, PageResult } from "./types";
import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../lib/errors";

export function useServerPage<T>(
    fetcher: (params: PageParams) => Promise<PageResult<T>>,
    pageSize = 10,
    enabled = true,
    scope = "",
) {
    const [position, setPosition] = useState({ scope, page: 1 });
    const page = position.scope === scope ? position.page : 1;
    const [reloadTick, setReloadTick] = useState(0);
    const [result, setResult] = useState<{
        key: string;
        scope: string;
        data?: PageResult<T>;
        error: string;
    }>();
    const key = JSON.stringify([scope, page, pageSize, reloadTick]);
    const setPage = useCallback((next: number) => setPosition({ scope, page: Math.max(1, next) }), [
        scope,
    ]);
    const reload = useCallback(() => setReloadTick((n) => n + 1), []);
    useEffect(() => {
        if (!enabled) return;
        let active = true;
        fetcher({ page, pageSize }).then((data) => {
            if (!active) return;
            if (page > data.totalPages) {
                setPage(data.totalPages);
                return;
            }
            setResult({ key, scope, data, error: "" });
        }).catch((error: unknown) => {
            if (active) setResult({ key, scope, error: getErrorMessage(error) });
        });
        return () => {
            active = false;
        };
    }, [enabled, fetcher, page, pageSize, key, scope, setPage]);
    const current = enabled && result?.key === key ? result : undefined;
    const previous = enabled && result?.scope === scope ? result.data : undefined;
    return {
        items: current?.data?.items ?? [],
        page,
        totalPages: current?.data?.totalPages ?? previous?.totalPages ?? 1,
        totalItems: current?.data?.totalItems ?? previous?.totalItems ?? 0,
        loading: enabled && !current,
        error: current?.error ?? "",
        setPage,
        reload,
    };
}
