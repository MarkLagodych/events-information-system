import { useState } from "react";

export function useLocalPage<T>(items: readonly T[], pageSize = 10, scope = "") {
    const [position, setPosition] = useState({ scope, page: 1 });
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const page = Math.min(position.scope === scope ? position.page : 1, totalPages);
    if (position.scope !== scope || position.page !== page) setPosition({ scope, page });
    return {
        items: items.slice((page - 1) * pageSize, page * pageSize),
        page,
        totalPages,
        totalItems: items.length,
        setPage: (next: number) =>
            setPosition({ scope, page: Math.max(1, Math.min(next, totalPages)) }),
    };
}
