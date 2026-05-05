export type OrganizerRole = 'admin' | 'organizer';

export interface OrganizerAccountSnapshot {
  readonly id: string;
  readonly login: string;
  readonly passwordHash: string;
  readonly role: OrganizerRole;
}

export class OrganizerAccount {
  constructor(
    public readonly id: string,
    public readonly login: string,
    public readonly passwordHash: string,
    public readonly role: OrganizerRole,
  ) {
    if (!id.trim()) {
      throw new Error('Organizer account id is required.');
    }

    if (!login.trim()) {
      throw new Error('Organizer login is required.');
    }

    if (!passwordHash.trim()) {
      throw new Error('Organizer password hash is required.');
    }
  }

  toSnapshot(): OrganizerAccountSnapshot {
    return {
      id: this.id,
      login: this.login,
      passwordHash: this.passwordHash,
      role: this.role,
    };
  }
}
