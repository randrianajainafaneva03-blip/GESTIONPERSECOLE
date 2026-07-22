import { dbInstance } from '../db';
import { Notification, UserRole } from '../../src/types';

export class NotificationModel {
  static getAll(): Notification[] {
    return dbInstance.getNotifications();
  }

  static create(titre: string, message: string, rolesDestinataires: UserRole[]): Notification {
    return dbInstance.addNotification(titre, message, rolesDestinataires);
  }

  static findById(id: string): Notification | undefined {
    return dbInstance.getNotifications().find(n => n.id === id);
  }

  static save(): void {
    dbInstance.save();
  }
}
