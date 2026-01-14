/**
 * OpenTCG Frontend - User Entity
 * Domain entity representing a user
 */

import { User as UserData } from '../types/auth.types';

export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly picture: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {
    if (!id || id.trim().length === 0) {
      throw new Error('User ID cannot be empty');
    }
    if (!email || email.trim().length === 0) {
      throw new Error('User email cannot be empty');
    }
    if (!name || name.trim().length === 0) {
      throw new Error('User name cannot be empty');
    }
  }

  /**
   * Factory method to create a User instance from server data
   */
  static create(data: UserData): UserEntity {
    return new UserEntity(
      data.id,
      data.email,
      data.name,
      data.picture || null,
      new Date(data.createdAt),
      new Date(data.updatedAt)
    );
  }

  /**
   * Get display name (name or email fallback)
   */
  getDisplayName(): string {
    return this.name || this.email;
  }

  /**
   * Check if user has a profile picture
   */
  hasPicture(): boolean {
    return !!this.picture;
  }
}

