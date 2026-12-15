import type { AppModel } from "../../model/useAppModel";
import { SuggestPage } from "../../../pages/suggest";
import { MyEventsSection } from "../../../pages/my-events";
import { CreateEventSection } from "../../../pages/create-event";
import { ModerationSection } from "../../../pages/moderation";
import { PaymentsSection } from "../../../pages/payments";
import { UsersSection } from "../../../pages/users";
export function SuggestRoute({ model }: { model: AppModel; }) {
    const { auth, catalog, moderation } = model;
    if (!auth.isRegistered) return <p>Sign in to submit suggestions.</p>;

    return (
        <SuggestPage
            categories={catalog.categories}
            requests={moderation.mySuggestions}
            loading={moderation.mySuggestionsLoading}
            error={moderation.mySuggestionsError}
            onSubmit={(suggestion) => void moderation.submitSuggestion(suggestion)}
        />
    );
}

export function MyEventsRoute({ model }: { model: AppModel; }) {
    const { catalog, auth, navigation, flash, currentTime } = model;
    if (!auth.user) return <p>Sign in to view your events.</p>;
    return (
        <MyEventsSection
            key={auth.user.id}
            events={catalog.events}
            userId={auth.user.id}
            lookups={catalog.lookups}
            venues={catalog.venues}
            categories={catalog.categories}
            onSelectEvent={navigation.selectEvent}
            refreshCatalog={catalog.refresh}
            onFlash={flash}
            currentTime={currentTime}
        />
    );
}

export function CreateRoute({ model }: { model: AppModel; }) {
    const { catalog, moderation, navigation, flash, auth } = model;
    if (!auth.user) return <p>Sign in to create events.</p>;
    return (
        <CreateEventSection
            venues={catalog.venues}
            categories={catalog.categories}
            onSuggest={moderation.submitSuggestion}
            refreshCatalog={catalog.refresh}
            onNavigate={navigation.navigate}
            onFlash={flash}
        />
    );
}

export function ModerationRoute({ model }: { model: AppModel; }) {
    const { moderation, flash, catalog, auth } = model;
    if (!auth.canModerate) return <p>Moderator access required.</p>;
    return (
        <ModerationSection
            pendingEvents={moderation.pendingEvents}
            categories={catalog.categories}
            suggestions={moderation.suggestions}
            onRefreshModerationData={moderation.refreshModerationData}
            onFlash={flash}
        />
    );
}

export function PaymentsRoute({ model }: { model: AppModel; }) {
    const { auth, catalog, flash } = model;
    return auth.user
        ? <PaymentsSection key={auth.user.id} user={auth.user} events={catalog.events} onFlash={flash} />
        : <p>Sign in to view payments.</p>;
}

export function AdminUsersRoute({ model }: { model: AppModel; }) {
    const { auth, flash } = model;
    return auth.isAdmin && auth.user ? <UsersSection key={auth.user.id} userId={auth.user.id} onFlash={flash} /> : <p>Administrator access required.</p>;
}
