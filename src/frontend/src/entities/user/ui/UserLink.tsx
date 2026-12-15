import { Link } from "react-router";
import { userPath } from "../../../shared/lib/routes";

export function UserLink({ id, name }: { id?: string; name: string; }) {
    return id ? <Link className="font-semibold text-emerald-700 hover:underline" to={userPath(id)}>{name}</Link> : <span>{name}</span>;
}
