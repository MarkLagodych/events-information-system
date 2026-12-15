export type UserRecord = {
    id: string;
    login: string;
    email: string;
    role: "USER" | "MODERATOR" | "ADMIN";
    active: boolean;
};

export type AuthenticatedUser = UserRecord;

export type BackendUser = UserRecord;
