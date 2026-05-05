import type { OrganizerAccount } from '../domain/OrganizerAccount.js';

export type PasswordHasher = (password: string) => string | Promise<string>;

export interface AuthSession {
  readonly accountId: string;
  readonly login: string;
  readonly issuedAt: Date;
}

export class AuthService {
  constructor(
    private readonly accounts: readonly OrganizerAccount[],
    private readonly hashPassword: PasswordHasher,
  ) {}

  async login(login: string, password: string): Promise<AuthSession | null> {
    const account = this.accounts.find((candidate) => candidate.login === login);

    if (!account) {
      return null;
    }

    const passwordHash = await this.hashPassword(password);

    if (passwordHash !== account.passwordHash) {
      return null;
    }

    return {
      accountId: account.id,
      login: account.login,
      issuedAt: new Date(),
    };
  }
}
