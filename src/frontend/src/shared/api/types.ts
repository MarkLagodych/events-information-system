export type ApiResponse<T> = {
    data?: { details?: T };
    error?: { message?: string; details?: unknown };
};

export interface PageParams {
    page: number;
    pageSize: number;
}

export interface PageResult<T> {
    items: T[];
    page: number;
    totalPages: number;
    totalItems: number;
}

export type ServerPage<T> = PageResult<T> & {
    error: string;
    loading: boolean;
    setPage: (page: number) => void;
    reload: () => void;
};

export type Pagination = Pick<
    ServerPage<unknown>,
    "page" | "totalPages" | "totalItems" | "setPage"
>;
