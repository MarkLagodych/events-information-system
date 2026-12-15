import { SectionHeading } from "../../../shared/ui/molecules/SectionHeading";
import { CreateEventForm } from "./CreateEventForm";
import type { CreateEventFormProps } from "./CreateEventForm";

export function CreateEventPage(props: CreateEventFormProps) {
    return (
        <>
            <SectionHeading
                eyebrow="Event Manager"
                title="Create a New Event"
                text="After saving, the event will be sent to the moderator for approval."
                action={null}
            />
            <CreateEventForm {...props} />
        </>
    );
}
