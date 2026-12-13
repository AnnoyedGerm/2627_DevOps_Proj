export interface AuthUser {
    authenticated: boolean;
    username: string | null;
    displayName: string | null;
    email: string | null;
    groups: string[];
    avatarUrl: string | null;
}

export interface LldapUser {
    id: string;
    email: string;
    displayName: string;
    avatar: string | null;
    groups: {
        displayName: string;
    }[];
}
