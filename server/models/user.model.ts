import { dbInstance } from '../db';
import { User } from '../../src/types';

export interface UserSchema extends User {
  passwordHash: string;
}

export class UserModel {
  static getAll(): UserSchema[] {
    return dbInstance.getUsers();
  }

  static findById(id: string): UserSchema | undefined {
    return dbInstance.getUsers().find(u => u.id === id);
  }

  static findByUsername(username: string): UserSchema | undefined {
    return dbInstance.getUsers().find(u => u.username === username.toLowerCase());
  }

  static findByPersonnelId(personnelId: string): UserSchema | undefined {
    return dbInstance.getUsers().find(u => u.personnelId === personnelId);
  }

  static create(user: UserSchema): void {
    dbInstance.getUsers().push(user);
    dbInstance.save();
  }

  static deleteByPersonnelId(personnelId: string): void {
    const idx = dbInstance.getUsers().findIndex(u => u.personnelId === personnelId);
    if (idx !== -1) {
      dbInstance.getUsers().splice(idx, 1);
      dbInstance.save();
    }
  }

  static save(): void {
    dbInstance.save();
  }
}
