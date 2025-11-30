/**
 * OpenTCG Frontend - User Entity
 * Domain entity representing a user
 */

export class User {
  constructor(public readonly username: string) {
    if (!username || username.trim().length === 0) {
      throw new Error('Username cannot be empty');
    }
  }

  /**
   * Factory method to create a User instance
   */
  static create(username: string): User {
    return new User(username.trim());
  }
}

