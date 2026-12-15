import { Navigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { userPath } from "../../../shared/lib/routes";
import { getPublicUser } from "../../../entities/user";
import { getErrorMessage } from "../../../shared/lib/errors";
import { cardClass } from "../../../shared/ui/styles";

export function UserDetailPage() {
    const { id } = useParams();
    const profile = useQuery({
        queryKey: ["public-user", id],
        queryFn: () => getPublicUser(id ?? ""),
        enabled: Boolean(id),
    });
    return (
        <section className={`${cardClass} mx-auto max-w-xl p-6`}>
            <h1 className="text-2xl font-black">User Profile</h1>
            {profile.isPending ? <p>Loading profile...</p> : profile.isError
                ? (
                    <p role="alert">
                        {getErrorMessage(profile.error)}
                    </p>
                )
                : profile.data &&
                    (
                        <dl className="mt-6 grid gap-2">
                            <dt className="font-bold">Username</dt>
                            <dd>
                                {profile.data.login}
                            </dd>
                            <dt className="font-bold">Email</dt>
                            <dd>
                                {profile.data.email}
                            </dd>
                        </dl>
                    )}
        </section>
    );
}

export function UserDetailRedirect() {
    const { id } = useParams();
    return <Navigate to={id ? userPath(id) : "/spa/events"} replace />;
}
