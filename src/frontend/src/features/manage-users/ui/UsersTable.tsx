import { Button } from "../../../shared/ui/atoms/Button.tsx";
import type { UserRecord } from "../../../entities/user/index.ts";
import { cardClass } from "../../../shared/ui/styles.ts";
import { PaginationControls } from "../../../shared/ui/molecules/Pagination.tsx";

function User({ user, onEdit, onUpdateRole, onToggleActive }: {
    user: UserRecord;
    onEdit: (user: UserRecord) => void;
    onUpdateRole: (user: UserRecord, role: "USER" | "MODERATOR") => void;
    onToggleActive: (user: UserRecord) => void;
}) {
    return (
        <>
            <td className="px-5 py-4 font-bold">{user.login}</td>
            <td className="px-5 py-4 text-slate-500">{user.email}</td>
            <td className="px-5 py-4">
                {user.role === "ADMIN"
                    ? (
                        <span className="font-semibold">
                            Administrator (protected)
                        </span>
                    )
                    : (
                        <select
                            value={user.role}
                            onChange={(event) =>
                                onUpdateRole(
                                    user,
                                    event.target.value as "USER" | "MODERATOR",
                                )}
                            className="rounded-lg border border-slate-300 px-2 py-1.5"
                        >
                            <option value="USER">Registered User</option>
                            <option value="MODERATOR">Moderator</option>
                        </select>
                    )}
            </td>
            <td className="px-5 py-4">
                <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                >
                    {user.active ? "Active" : "Blocked"}
                </span>
            </td>
            <td className="px-5 py-4">
                {user.role !== "ADMIN" && (
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            onClick={() => onEdit(user)}
                            variant="secondary"
                        >
                            Edit
                        </Button>
                        <Button
                            onClick={() => onToggleActive(user)}
                            variant="secondary"
                        >
                            {user.active ? "Block" : "Activate"}
                        </Button>
                    </div>
                )}
            </td>
        </>
    );
}

export function UsersTable(
    {
        users,
        currentPage,
        totalPages,
        totalItems,
        onPageChange,
        onEdit,
        onUpdateRole,
        onToggleActive,
    }: {
        users: UserRecord[];
        currentPage: number;
        totalPages: number;
        totalItems: number;
        onPageChange: (page: number) => void;
        onEdit: (user: UserRecord) => void;
        onUpdateRole: (user: UserRecord, role: "USER" | "MODERATOR") => void;
        onToggleActive: (user: UserRecord) => void;
    },
) {
    return (
        <div className={`${cardClass} overflow-hidden`}>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-5 py-4">Login</th>
                            <th className="px-5 py-4">Email</th>
                            <th className="px-5 py-4">Role</th>
                            <th className="px-5 py-4">Status</th>
                            <th className="px-5 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {users.map((user) => (
                            <tr key={user.id}>
                                <User
                                    user={user}
                                    onEdit={onEdit}
                                    onUpdateRole={onUpdateRole}
                                    onToggleActive={onToggleActive}
                                />
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-5 py-8 text-center text-slate-500"
                                >
                                    No users found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                onPageChange={onPageChange}
            />
        </div>
    );
}
