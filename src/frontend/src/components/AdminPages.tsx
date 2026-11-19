import { useState } from "react";
import type { CategoryEditor } from "../types";
import { formatEventDate } from "../services/eventMapper";
import { SectionHeading } from "./EventPages";
import { buttonPrimary, buttonSecondary, cardClass, Field, inputClass } from "./ui";

export function ModerationPage(
    { events, venues, setVenues, setEvents, suggestions, onReviewSuggestion, onApprove, flash },
) {
    const [editingVenue, setEditingVenue] = useState(null);
    const [venueDraft, setVenueDraft] = useState({ name: "", address: "", description: "" });
    const pendingEvents = events.filter((event) => event.status !== "Approved");

    function editVenue(venue) {
        setEditingVenue(venue);
        setVenueDraft({
            name: venue.name,
            address: venue.address,
            description: venue.description || "",
        });
    }

    function saveVenue(event) {
        event.preventDefault();
        const name = venueDraft.name.trim();
        const address = venueDraft.address.trim();
        if (!name || !address) return;
        setVenues((prev) =>
            prev.map((venue) =>
                venue.id === editingVenue.id
                    ? { ...venue, name, address, description: venueDraft.description.trim() }
                    : venue
            )
        );
        setEvents((prev) =>
            prev.map((item) =>
                item.venue === editingVenue.name ? { ...item, venue: name, address } : item
            )
        );
        setEditingVenue(null);
        flash("Venue updated.");
    }
    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="System Moderation"
                text="Review events, venues, and suggestions. Moderators can also manage categories and comments."
                action={null}
            />
            <div className="grid gap-6 xl:grid-cols-2">
                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">Events Pending Approval</h2>
                    <div className="mt-4 space-y-3">
                        {pendingEvents.map((event) => (
                            <div key={event.id} className="rounded-2xl bg-slate-50 p-4">
                                <div className="flex gap-3">
                                    <span className="text-3xl">{event.emoji}</span>
                                    <div className="flex-1">
                                        <h3 className="font-black">{event.title}</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {event.organizer} · {formatEventDate(event.start)}
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() =>
                                            onApprove(event.id)}
                                        className={buttonPrimary}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            flash("Event returned to the organizer for revision.")}
                                        className={buttonSecondary}
                                    >
                                        Return for Revision
                                    </button>
                                </div>
                            </div>
                        ))}
                        {pendingEvents.length === 0 && (
                            <p className="mt-4 text-sm text-slate-500">
                                No events are waiting for approval.
                            </p>
                        )}
                    </div>
                </section>

                <section className={`${cardClass} p-6`}>
                    <h2 className="text-xl font-black">Venues</h2>
                    <div className="mt-4 space-y-3">
                        {venues.map((venue) => (
                            <div key={venue.id} className="rounded-2xl bg-slate-50 p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h3 className="font-black">{venue.name}</h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {venue.address}
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                            venue.status === "Approved"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-amber-100 text-amber-700"
                                        }`}
                                    >
                                        {venue.status}
                                    </span>
                                </div>
                                {venue.status !== "Approved" && (
                                    <button
                                        onClick={() => {
                                            setVenues((prev) =>
                                                prev.map((v) =>
                                                    v.id === venue.id
                                                        ? { ...v, status: "Approved" }
                                                        : v
                                                )
                                            );
                                            flash("Venue approved.");
                                        }}
                                        className={`${buttonPrimary} mt-4`}
                                    >
                                        Approve Venue
                                    </button>
                                )}
                                <button
                                    onClick={() => editVenue(venue)}
                                    className={`${buttonSecondary} mt-4`}
                                >
                                    Edit Venue
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
                <section className={`${cardClass} p-6 xl:col-span-2`}>
                    <h2 className="text-xl font-black">Suggestions for Review</h2>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        {suggestions.map((suggestion) => (
                            <div key={suggestion.id} className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-bold uppercase text-emerald-700">
                                    {suggestion.kind === "venue"
                                        ? "Venue"
                                        : suggestion.kind === "subcategory"
                                        ? "Subcategory"
                                        : "Category"}
                                </p>
                                <h3 className="mt-1 font-black">{suggestion.name}</h3>
                                {suggestion.parent && (
                                    <p className="text-sm text-slate-600">
                                        Under {suggestion.parent}
                                    </p>
                                )}
                                {suggestion.address && (
                                    <p className="text-sm text-slate-600">{suggestion.address}</p>
                                )}
                                {suggestion.description && (
                                    <p className="mt-2 text-sm text-slate-600">
                                        {suggestion.description}
                                    </p>
                                )}
                                <div className="mt-4 flex gap-2">
                                    <button
                                        onClick={() =>
                                            onReviewSuggestion(suggestion, true)}
                                        className={buttonPrimary}
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            onReviewSuggestion(suggestion, false)}
                                        className={buttonSecondary}
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                        {suggestions.length === 0 && (
                            <p className="text-sm text-slate-500">
                                No suggestions are waiting for review.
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
                        <h2 id="edit-venue-title" className="text-xl font-black">Edit Venue</h2>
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
                            <button className={buttonPrimary}>Save Venue</button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

export function CategoriesPage({ categories, setCategories, setEvents }) {
    const [openCategory, setOpenCategory] = useState<string | null>(null);
    const [editor, setEditor] = useState<CategoryEditor | null>(null);
    const [categoryName, setCategoryName] = useState("");

    const toggleCategory = (categoryName) => {
        setOpenCategory((prev) => (prev === categoryName ? null : categoryName));
    };

    function openEditor(mode, category, parent = "") {
        setEditor({ mode, category, parent });
        setCategoryName(mode === "edit-category" ? category : "");
    }

    function saveCategory(event) {
        event.preventDefault();
        const name = categoryName.trim();
        if (!name) return;

        if (editor.mode === "add-category") {
            if (categories.some((item) => item.name.toLowerCase() === name.toLowerCase())) return;
            setCategories((prev) => [...prev, { name, children: [] }]);
        } else if (editor.mode === "edit-category") {
            setCategories((prev) =>
                prev.map((item) => item.name === editor.category ? { ...item, name } : item)
            );
            setEvents((prev) =>
                prev.map((item) =>
                    item.category === editor.category ? { ...item, category: name } : item
                )
            );
            setOpenCategory(name);
        } else {
            setCategories((prev) =>
                prev.map((item) =>
                    item.name === editor.parent
                        ? item.children.some((child) => child.toLowerCase() === name.toLowerCase())
                            ? item
                            : { ...item, children: [...item.children, name] }
                        : item
                )
            );
            setOpenCategory(editor.parent);
        }
        setEditor(null);
    }

    return (
        <>
            <SectionHeading
                eyebrow="Moderator"
                title="Event Categories"
                text="Manage event categories and their subcategories."
                action={
                    <button
                        onClick={() => openEditor("add-category", "")}
                        className={buttonPrimary}
                    >
                        + Add Category
                    </button>
                }
            />
            <div className="grid gap-5">
                {categories.map((category) => (
                    <section key={category.name} className={`${cardClass} overflow-hidden`}>
                        <button
                            onClick={() =>
                                toggleCategory(category.name)}
                            aria-expanded={openCategory === category.name}
                            className="flex w-full items-center justify-between px-6 py-5 text-left font-black"
                        >
                            {category.name}
                            <span aria-hidden="true">
                                {openCategory === category.name ? "−" : "+"}
                            </span>
                        </button>
                        {openCategory === category.name && (
                            <div className="border-t border-slate-200 px-6 py-5">
                                <div className="flex flex-wrap gap-2">
                                    {category.children.map((child) => (
                                        <span
                                            key={child}
                                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700"
                                        >
                                            {child}
                                        </span>
                                    ))}
                                    {category.children.length === 0 && (
                                        <p className="text-sm text-slate-500">
                                            No subcategories yet.
                                        </p>
                                    )}
                                </div>
                                <div className="mt-5 flex flex-wrap gap-2">
                                    <button
                                        onClick={() =>
                                            openEditor("edit-category", category.name)}
                                        className={buttonSecondary}
                                    >
                                        Edit Category
                                    </button>
                                    <button
                                        onClick={() =>
                                            openEditor("add-subcategory", "", category.name)}
                                        className={buttonSecondary}
                                    >
                                        Add Subcategory
                                    </button>
                                </div>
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
                        <h2 id="category-editor-title" className="text-xl font-black">
                            {editor.mode === "add-category"
                                ? "Add Category"
                                : editor.mode === "edit-category"
                                ? "Edit Category"
                                : "Add Subcategory"}
                        </h2>
                        {editor.mode === "add-subcategory" && (
                            <p className="text-sm text-slate-600">
                                Parent category: {editor.parent}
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
                                onChange={(event) => setCategoryName(event.target.value)}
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
                            <button className={buttonPrimary}>Save</button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

export function UsersPage({ users, setUsers, flash }) {
    const [showNewUserForm, setShowNewUserForm] = useState(false);
    const [newUser, setNewUser] = useState({ name: "", email: "", role: "Registered User" });

    function addUser(event) {
        event.preventDefault();
        const name = newUser.name.trim();
        const email = newUser.email.trim();
        if (!name || !email) return;
        if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
            flash("An account with that email already exists.");
            return;
        }
        setUsers((
            prev,
        ) => [...prev, { id: Date.now(), name, email, role: newUser.role, active: true }]);
        setNewUser({ name: "", email: "", role: "Registered User" });
        setShowNewUserForm(false);
        flash("User account created.");
    }

    return (
        <>
            <SectionHeading
                eyebrow="Administrator"
                title="User Management"
                text="Manage user access and account status. The Administrator role cannot be assigned here."
                action={
                    <button onClick={() => setShowNewUserForm(true)} className={buttonPrimary}>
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
                        <h2 id="new-user-title" className="text-xl font-black">Add User</h2>
                        <Field label="Name">
                            <input
                                required
                                value={newUser.name}
                                onChange={(event) =>
                                    setNewUser((prev) => ({ ...prev, name: event.target.value }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Email">
                            <input
                                required
                                type="email"
                                value={newUser.email}
                                onChange={(event) =>
                                    setNewUser((prev) => ({ ...prev, email: event.target.value }))}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Role">
                            <select
                                value={newUser.role}
                                onChange={(event) =>
                                    setNewUser((prev) => ({ ...prev, role: event.target.value }))}
                                className={inputClass}
                            >
                                <option>Registered User</option>
                                <option>Moderator</option>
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
                            <button className={buttonPrimary}>Create User</button>
                        </div>
                    </form>
                </div>
            )}
            <div className={`${cardClass} overflow-hidden`}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-5 py-4">User</th>
                                <th className="px-5 py-4">Email</th>
                                <th className="px-5 py-4">Role</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-5 py-4 font-bold">{user.name}</td>
                                    <td className="px-5 py-4 text-slate-500">{user.email}</td>
                                    <td className="px-5 py-4">
                                        {user.role === "Administrator"
                                            ? (
                                                <span className="font-semibold">
                                                    Administrator (protected)
                                                </span>
                                            )
                                            : (
                                                <select
                                                    value={user.role}
                                                    onChange={(e) =>
                                                        setUsers((prev) =>
                                                            prev.map((item) =>
                                                                item.id === user.id
                                                                    ? {
                                                                        ...item,
                                                                        role: e.target.value,
                                                                    }
                                                                    : item
                                                            )
                                                        )}
                                                    className="rounded-lg border border-slate-300 px-2 py-1.5"
                                                >
                                                    <option>Registered User</option>
                                                    <option>Moderator</option>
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
                                        <button
                                            onClick={() => {
                                                setUsers((prev) =>
                                                    prev.map((u) =>
                                                        u.id === user.id
                                                            ? { ...u, active: !u.active }
                                                            : u
                                                    )
                                                );
                                                flash(
                                                    user.active
                                                        ? "User has been blocked."
                                                        : "User has been activated.",
                                                );
                                            }}
                                            className={buttonSecondary}
                                        >
                                            {user.active ? "Block" : "Activate"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
}
