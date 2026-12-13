import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { AuthUser, LldapUser } from './types.js';

@Injectable()
export class AuthService {
  private lldapToken: string | null = null;
  private lldapTokenExpiresAt = 0;

  private async getLldapToken(): Promise<string> {
    if (this.lldapToken && Date.now() < this.lldapTokenExpiresAt) {
      return this.lldapToken;
    }

    let response: Response;

    try {
      response = await fetch(`${this.lldapUrl}/auth/simple/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: process.env.LLDAP_SERVICE_USER,
          password: process.env.LLDAP_SERVICE_PASSWORD,
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException('LLDAP unavailable');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException('LLDAP authentication failed');
    }

    const { token } = await response.json();

    if (!token) {
      throw new ServiceUnavailableException('LLDAP did not return a token');
    }

    this.lldapToken = token;
    this.lldapTokenExpiresAt = Date.now() + 23 * 60 * 60 * 1000;

    return token;
  }

  private readonly autheliaUrl =
    process.env.AUTHELIA_INTERNAL_URL ?? 'http://authelia:9091';

  private readonly lldapUrl = process.env.LLDAP_URL ?? 'http://lldap:17170';

  async getCurrentUser(cookie?: string): Promise<AuthUser> {
    const session = await this.getAutheliaSession(cookie);

    if (!session) {
      return this.unauthenticated();
    }

    const user = await this.getLldapUser(session.username);

    return {
      authenticated: true,
      username: session.username,
      displayName: user.displayName,
      email: user.email,
      groups: user.groups.map((group) => group.displayName),
      avatarUrl: user.avatar ? 'https://info.nexovault.cc/api/auth/avatar' : null,
    };
  }

  private async getAutheliaSession(
    cookie?: string,
  ): Promise<{ username: string } | null> {
    if (!cookie?.includes('authelia_session=')) {
      return null;
    }

    let response: Response;

    try {
      response = await fetch(`${this.autheliaUrl}/api/authz/forward-auth`, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          cookie,
          'X-Forwarded-Method': 'GET',
          'X-Forwarded-Proto': 'https',
          'X-Forwarded-Host': 'info.nexovault.cc',
          'X-Forwarded-URI': '/',
        },
        signal: AbortSignal.timeout(5000),
      });
	console.log('[DEBUG MODE] Authelia request received')
    } catch (err){
      console.error('[AUTH DEBUG] Fetch naar Authelia faalde:', err);
      throw new ServiceUnavailableException('Authelia unavailable');
    }

    if ([401, 403, 302, 303].includes(response.status)) {
      return null;
    }

    if (response.status !== 200) {
      throw new ServiceUnavailableException('Unexpected Authelia response');
    }

    const username = response.headers.get('Remote-User');

    if (!username) {
      return null;
    }

    return { username };
  }

  private async getLldapUser(username: string): Promise<LldapUser> {
    const token = await this.getLldapToken();

    const query = `
            query GetUser($userId: String!) {
                user(userId: $userId) {
                    id
                    email
                    displayName
                    avatar
                    groups {
                        displayName
                    }
                }
            }
        `;

    let response: Response;

    try {
      response = await fetch(`${this.lldapUrl}/api/graphql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          query,
          variables: { userId: username },
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      throw new ServiceUnavailableException('LLDAP GraphQL unavailable');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException('LLDAP GraphQL request failed');
    }

    const result = await response.json();

    if (result.errors?.length || !result.data?.user) {
      throw new ServiceUnavailableException(
        'Could not retrieve user from LLDAP',
      );
    }

    return result.data.user as LldapUser;
  }

  async getCurrentUserAvatar(cookie?: string): Promise<Buffer | null> {
    const session = await this.getAutheliaSession(cookie);

    if (!session) {
      return null;
    }

    const user = await this.getLldapUser(session.username);

    if (!user.avatar) {
      return null;
    }

    // Reject excessively large Base64 avatars (max. 2 MB decoded).
    if (user.avatar.length > 2_800_000) {
      throw new ServiceUnavailableException('Avatar exceeds maximum size');
    }

    if (
      user.avatar.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(user.avatar)
    ) {
      throw new ServiceUnavailableException('Invalid avatar encoding');
    }

    const avatar = Buffer.from(user.avatar, 'base64');

    if (
      avatar.length > 2 * 1024 * 1024 ||
      avatar.toString('base64') !== user.avatar
    ) {
      throw new ServiceUnavailableException('Invalid avatar data');
    }

    // JPEG files start with FF D8 FF.
    if (
      avatar.length < 3 ||
      avatar[0] !== 0xff ||
      avatar[1] !== 0xd8 ||
      avatar[2] !== 0xff
    ) {
      throw new ServiceUnavailableException('Invalid avatar image');
    }

    return avatar;
  }

  private unauthenticated(): AuthUser {
    return {
      authenticated: false,
      username: null,
      displayName: null,
      email: null,
      groups: [],
      avatarUrl: null,
    };
  }
}
