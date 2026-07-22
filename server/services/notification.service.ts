import { NotificationModel } from '../models/notification.model';
import { Notification, UserRole } from '../../src/types';

export class NotificationService {
  static getForRole(role: UserRole): Notification[] {
    return NotificationModel.getAll().filter(n => n.rolesDestinataires.includes(role));
  }

  static markAsRead(id: string, userId: string): void {
    const notif = NotificationModel.findById(id);
    if (notif && !notif.luPar.includes(userId)) {
      notif.luPar.push(userId);
      NotificationModel.save();
    }
  }

  static markAllAsRead(userId: string, userRole: UserRole): void {
    NotificationModel.getAll().forEach(notif => {
      if (notif.rolesDestinataires.includes(userRole) && !notif.luPar.includes(userId)) {
        notif.luPar.push(userId);
      }
    });
    NotificationModel.save();
  }
}
