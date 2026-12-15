export type UserRecord = {
    id: string;
    login: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    active: boolean;
};

export type AuthenticatedUser = {
    id: string;
    login: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    active: boolean;
};

export type BackendUser = UserRecord;
