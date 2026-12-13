
export interface AuthUser {
    authenticated: boolean;
    username: string | null;
    displayName: string | null;
    email: string | null;
    groups: string[];
    avatarUrl: string | null;
}
