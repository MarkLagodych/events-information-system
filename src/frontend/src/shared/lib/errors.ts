export function getErrorMessage(
    error: unknown,
    fallback = "Request failed.",
): string {
    return error instanceof Error ? error.message : fallback;
}

export function formatActionError(prefix: string, error: unknown): string {
    return `${prefix}: ${error instanceof Error ? error.message : "Request failed."}`;
}
