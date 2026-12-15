import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { userPath } from "../../../shared/lib/routes";
import { getPublicUser } from "../api/userApi";

interface UserLinkProps {
    id?: string | null;
    name?: string | null;
}

export function UserLink({ id, name }: UserLinkProps) {
    const query = useQuery({
        queryKey: ["public-user", id],
        queryFn: () => getPublicUser(id!),
        enabled: Boolean(id),
        staleTime: 60_000,
    });
    const fallback = name && name !== id &&
            !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(name)
        ? name
        : undefined;
    const login = query.data?.login ?? fallback ??
        (query.isFetching ? "Loading..." : "Unknown user");

    return id
        ? (
            <Link className="font-semibold text-emerald-700 hover:underline" to={userPath(id)}>
                {login}
            </Link>
        )
        : <span>{login}</span>;
}
