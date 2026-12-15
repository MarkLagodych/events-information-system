export function appendUniqueId(ids: string[], id: string): string[] {
    return ids.includes(id) ? ids : [...ids, id];
}

export function removeId(ids: string[], id: string): string[] {
    return ids.filter((item) => item !== id);
}
