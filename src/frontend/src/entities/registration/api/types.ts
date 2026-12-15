export type BackendRegistration = {
    id: number;
    eventId: number;
    eventFeeId: number | null;
    paymentConfirmedAt: string | null;
};

export type BackendEventRegistration = {
    id: number;
    registeredAt: string;
    paymentConfirmedAt: string | null;
    eventFeeId: number | null;
    eventId: number;
    userId: string;
    userLogin: string;
    eventTitle: string;
};

export type BackendEventRegistrationCount = {
    count: number;
};
