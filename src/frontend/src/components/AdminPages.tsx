import { useState } from "react";
import type { FormEvent } from "react";
import type {
    CategoryEditor,
    CategoryRecord,
    EventRecord,
    Suggestion,
    UserRecord,
    VenueRecord,
} from "../types.ts";
import { formatEventDate } from "../services/eventMapper.ts";
import { categoryPath } from "../services/category.ts";
import { SectionHeading } from "./EventBrowsePages.tsx";
import {
    buttonPrimary,
    buttonSecondary,
    cardClass,
    Field,
    inputClass,
} from "./ui.tsx";

type ModerationPageProps = {
    events: EventRecord[];
    venues: VenueRecord[];
    suggestions: Suggestion[];
    onReviewSuggestion: (suggestion: Suggestion, approved: boolean) => void;
    onApproveEvent: (id: string) => void;
    onRejectEvent: (id: string) => void;
    onUpdateVenue: (
        venue: VenueRecord,
        changes: Pick<VenueRecord, "name" | "address" | "description">,
    ) => void;
};

export function ModerationPage({
    events,
    venues,
    suggestions,
    onReviewSuggestion,
    onApproveEvent,
    onRejectEvent,
    onUpdateVenue,
}: ModerationPageProps) {
    const [editingVenue, setEditingVenue] = useState<VenueRecord | null>(null);
    const [venueDraft, setVenueDraft] = useState({
        name: "",
        address: "",
        description: "",
    });

    function editVenue(venue: VenueRecord) {
        setEditingVenue(venue);
        setVenueDraft({
            name: venue.name,
            address: venue.address,
            description: venue.description || "",
        });
    }

    function saveVenue(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = venueDraft.name.trim();
        const address = venueDraft.address.trim();
        if (!editingVenue || !name || !address) return;
        onUpdateVenue(editingVenue, {
            name,
            address,
            description: venueDraft.description.trim(),
        });
        setEditingVenue(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="System Moderation"
                text="Review event, venue, and category requests. Approved venues can be updated here."
                action={null}
            />
            <div className="grid gap-6 xl:grid-cols-2">
                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">
                        Events Pending Approval
                    </h2>
                    <div className="mt-4 space-y-3">
                        {events.map((event) => (
                            <div
                                key={event.id}
                                className="rounded-2xl bg-slate-50 p-4"
                            >
                                <div className="flex-1">
                                    <h3 className="font-black">
                                        {event.title}
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {event.organizer} ·{" "}
                                        {formatEventDate(event.start)}
                                    </p>
                                    {event.advancePaymentRequired && (
                                        <p className="mt-1 text-xs font-bold text-amber-700">
                                            Advance payment required
                                        </p>
                                    )}
                                </div>
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() => onApproveEvent(event.id)}
                                        className={buttonPrimary}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => onRejectEvent(event.id)}
                                        className={buttonSecondary}
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                        {events.length === 0 && (
                            <p className="mt-4 text-sm text-slate-500">
                                No events are waiting for approval.
                            </p>
                        )}
                    </div>
                </section>

                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">Approved Venues</h2>
                    <div className="mt-4 space-y-3">
                        {venues.map((venue) => (
                            <div
                                key={venue.id}
                                className="rounded-2xl bg-slate-50 p-4"
                            >
                                <h3 className="font-black">{venue.name}</h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    {venue.address}
                                </p>
                                <button
                                    onClick={() => editVenue(venue)}
                                    className={`${buttonSecondary} mt-4`}
                                >
                                    Edit Venue
                                </button>
                            </div>
                        ))}
                        {venues.length === 0 && (
                            <p className="mt-4 text-sm text-slate-500">
                                No approved venues are available.
                            </p>
                        )}
                    </div>
                </section>

                <section className={`${cardClass} p-6 xl:col-span-2`}>
                    <h2 className="text-xl font-black">
                        Venue and Category Requests
                    </h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {suggestions.map((suggestion) => (
                            <div
                                key={suggestion.id}
                                className="rounded-xl bg-slate-50 p-4"
                            >
                                <p className="text-xs font-bold uppercase text-emerald-700">
                                    {suggestion.kind === "venue"
                                        ? "Venue"
                                        : suggestion.kind === "subcategory"
                                        ? "Subcategory"
                                        : "Category"}
                                </p>
                                <h3 className="mt-1 font-black">
                                    {suggestion.parent
                                        ? `${suggestion.parent} / ${suggestion.name}`
                                        : suggestion.name}
                                </h3>
                                {suggestion.address && (
                                    <p className="text-sm text-slate-600">
                                        {suggestion.address}
                                    </p>
                                )}
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() =>
                                            onReviewSuggestion(
                                                suggestion,
                                                true,
                                            )}
                                        className={buttonPrimary}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            onReviewSuggestion(
                                                suggestion,
                                                false,
                                            )}
                                        className={buttonSecondary}
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                        {suggestions.length === 0 && (
                            <p className="text-sm text-slate-500">
                                No requests are waiting for review.
                            </p>
                        )}
                    </div>
                </section>
            </div>
            {editingVenue && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-venue-title"
                        onSubmit={saveVenue}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2
                            id="edit-venue-title"
                            className="text-xl font-black"
                        >
                            Edit Venue
                        </h2>
                        <Field label="Venue Name">
                            <input
                                required
                                value={venueDraft.name}
                                onChange={(event) =>
                                    setVenueDraft((prev) => ({
                                        ...prev,
                                        name: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Address">
                            <input
                                required
                                value={venueDraft.address}
                                onChange={(event) =>
                                    setVenueDraft((prev) => ({
                                        ...prev,
                                        address: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Description">
                            <textarea
                                value={venueDraft.description}
                                onChange={(event) =>
                                    setVenueDraft((prev) => ({
                                        ...prev,
                                        description: event.target.value,
                                    }))}
                                className={`${inputClass} min-h-24`}
                            />
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditingVenue(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>
                                Save Venue
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

type CategoriesPageProps = {
    categories: CategoryRecord[];
    onCreateCategory: (name: string, parentId: number | null) => void;
};

export function CategoriesPage(
    { categories, onCreateCategory }: CategoriesPageProps,
) {
    const [openCategory, setOpenCategory] = useState<number | null>(null);
    const [editor, setEditor] = useState<CategoryEditor | null>(null);
    const [categoryName, setCategoryName] = useState("");
    const categoriesById = new Map(categories.map((item) => [item.id, item]));

    function openEditor(
        mode: CategoryEditor["mode"],
        parent: number | null = null,
    ) {
        setEditor({ mode, parent });
        setCategoryName("");
    }

    function saveCategory(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = categoryName.trim();
        if (!name || !editor) return;
        const parentId = editor.mode === "add-subcategory"
            ? editor.parent
            : null;
        if (editor.mode === "add-subcategory" && parentId == null) return;
        onCreateCategory(name, parentId);
        if (editor.mode === "add-subcategory") setOpenCategory(editor.parent);
        setEditor(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="Event Categories"
                text="Submit new categories or subcategories for approval. Existing categories are read-only."
                action={
                    <button
                        onClick={() => openEditor("add-category")}
                        className={buttonPrimary}
                    >
                        + Add Category
                    </button>
                }
            />
            <div className="grid gap-5">
                {categories.map((category) => (
                    <section
                        key={category.id}
                        className={`${cardClass} overflow-hidden`}
                    >
                        <button
                            onClick={() =>
                                setOpenCategory((prev) =>
                                    prev === category.id ? null : category.id
                                )}
                            aria-expanded={openCategory === category.id}
                            className="flex w-full items-center justify-between px-6 py-5 text-left font-black"
                        >
                            {categoryPath(category, categoriesById)}
                            <span aria-hidden="true">
                                {openCategory === category.id ? "−" : "+"}
                            </span>
                        </button>
                        {openCategory === category.id && (
                            <div className="border-t border-slate-200 px-6 py-5">
                                <div className="flex flex-wrap gap-2">
                                    {category.children.map((childId) => {
                                        const child = categoriesById.get(
                                            childId,
                                        );
                                        return child
                                            ? (
                                                <span
                                                    key={child.id}
                                                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
                                                >
                                                    {categoryPath(
                                                        child,
                                                        categoriesById,
                                                    )}
                                                </span>
                                            )
                                            : null;
                                    })}
                                    {category.children.length === 0 && (
                                        <p className="text-sm text-slate-500">
                                            No subcategories yet.
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={() =>
                                        openEditor(
                                            "add-subcategory",
                                            category.id,
                                        )}
                                    className={`${buttonSecondary} mt-5`}
                                >
                                    Add Subcategory
                                </button>
                            </div>
                        )}
                    </section>
                ))}
            </div>
            {editor && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-editor-title"
                        onSubmit={saveCategory}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2
                            id="category-editor-title"
                            className="text-xl font-black"
                        >
                            {editor.mode === "add-category"
                                ? "Add Category"
                                : "Add Subcategory"}
                        </h2>
                        {editor.mode === "add-subcategory" && (
                            <p className="text-sm text-slate-600">
                                Parent category: {editor.parent == null
                                    ? ""
                                    : categoriesById.get(editor.parent)
                                    ? categoryPath(
                                        categoriesById.get(editor.parent)!,
                                        categoriesById,
                                    )
                                    : ""}
                            </p>
                        )}
                        <Field
                            label={editor.mode === "add-subcategory"
                                ? "Subcategory Name"
                                : "Category Name"}
                        >
                            <input
                                autoFocus
                                required
                                value={categoryName}
                                onChange={(event) =>
                                    setCategoryName(event.target.value)}
                                className={inputClass}
                            />
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditor(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>
                                Submit for Approval
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

type UsersPageProps = {
    users: UserRecord[];
    onCreateUser: (
        user: {
            login: string;
            email: string;
            password: string;
            role: "USER" | "MODERATOR";
        },
    ) => void;
    onUpdateRole: (user: UserRecord, role: "USER" | "MODERATOR") => void;
    onToggleActive: (user: UserRecord) => void;
    onUpdateProfile: (user: UserRecord, email: string, login: string) => void;
};

export function UsersPage({
    users,
    onCreateUser,
    onUpdateRole,
    onToggleActive,
    onUpdateProfile,
}: UsersPageProps) {
    const [showNewUserForm, setShowNewUserForm] = useState(false);
    const [newUser, setNewUser] = useState({
        login: "",
        email: "",
        password: "",
        role: "USER" as "USER" | "MODERATOR",
    });
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
    const [profileDraft, setProfileDraft] = useState({ login: "", email: "" });

    function openProfileEditor(user: UserRecord) {
        setEditingUser(user);
        setProfileDraft({ login: user.login, email: user.email });
    }

    function saveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editingUser) return;
        onUpdateProfile(
            editingUser,
            profileDraft.email.trim(),
            profileDraft.login.trim(),
        );
        setEditingUser(null);
    }

    function addUser(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        onCreateUser({
            login: newUser.login.trim(),
            email: newUser.email.trim(),
            password: newUser.password,
            role: newUser.role,
        });
        setNewUser({ login: "", email: "", password: "", role: "USER" });
        setShowNewUserForm(false);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Administrator"
                title="User Management"
                text="Manage user access and account status. The Administrator role cannot be assigned here."
                action={
                    <button
                        onClick={() => setShowNewUserForm(true)}
                        className={buttonPrimary}
                    >
                        + Add User
                    </button>
                }
            />
            {showNewUserForm && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="new-user-title"
                        onSubmit={addUser}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2 id="new-user-title" className="text-xl font-black">
                            Add User
                        </h2>
                        <Field label="Login">
                            <input
                                required
                                value={newUser.login}
                                onChange={(event) =>
                                    setNewUser((prev) => ({
                                        ...prev,
                                        login: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Email">
                            <input
                                required
                                type="email"
                                value={newUser.email}
                                onChange={(event) =>
                                    setNewUser((prev) => ({
                                        ...prev,
                                        email: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Temporary Password">
                            <input
                                required
                                type="password"
                                minLength={8}
                                value={newUser.password}
                                onChange={(event) =>
                                    setNewUser((prev) => ({
                                        ...prev,
                                        password: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Role">
                            <select
                                value={newUser.role}
                                onChange={(event) =>
                                    setNewUser((prev) => ({
                                        ...prev,
                                        role: event.target.value as
                                            | "USER"
                                            | "MODERATOR",
                                    }))}
                                className={inputClass}
                            >
                                <option value="USER">Registered User</option>
                                <option value="MODERATOR">Moderator</option>
                            </select>
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowNewUserForm(false)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>
                                Create User
                            </button>
                        </div>
                    </form>
                </div>
            )}
            {editingUser && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
                    <form
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-profile-title"
                        onSubmit={saveProfile}
                        className={`${cardClass} w-full max-w-md space-y-4 p-6 shadow-2xl`}
                    >
                        <h2
                            id="edit-profile-title"
                            className="text-xl font-black"
                        >
                            Edit User Profile
                        </h2>
                        <Field label="Login">
                            <input
                                required
                                value={profileDraft.login}
                                onChange={(event) =>
                                    setProfileDraft((prev) => ({
                                        ...prev,
                                        login: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Email">
                            <input
                                required
                                type="email"
                                value={profileDraft.email}
                                onChange={(event) =>
                                    setProfileDraft((prev) => ({
                                        ...prev,
                                        email: event.target.value,
                                    }))}
                                className={inputClass}
                            />
                        </Field>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditingUser(null)}
                                className={buttonSecondary}
                            >
                                Cancel
                            </button>
                            <button className={buttonPrimary}>
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            )}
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
                                    <td className="px-5 py-4 font-bold">
                                        {user.login}
                                    </td>
                                    <td className="px-5 py-4 text-slate-500">
                                        {user.email}
                                    </td>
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
                                                            event.target
                                                                .value as
                                                                    | "USER"
                                                                    | "MODERATOR",
                                                        )}
                                                    className="rounded-lg border border-slate-300 px-2 py-1.5"
                                                >
                                                    <option value="USER">
                                                        Registered User
                                                    </option>
                                                    <option value="MODERATOR">
                                                        Moderator
                                                    </option>
                                                </select>
                                            )}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                                user.active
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
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openProfileEditor(user)}
                                                    className={buttonSecondary}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        onToggleActive(user)}
                                                    className={buttonSecondary}
                                                >
                                                    {user.active
                                                        ? "Block"
                                                        : "Activate"}
                                                </button>
                                            </div>
                                        )}
                                    </td>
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
            </div>
        </>
    );
}
