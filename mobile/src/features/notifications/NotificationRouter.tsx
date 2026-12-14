import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { routeForNotification } from './routing';

let lastHandled: string | null = null;

/** Ouvre le bon écran quand l'utilisateur touche une notification, y compris application fermée. */
export function NotificationRouter() {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;

    const key = response.notification.request.identifier;
    if (lastHandled === key) return;
    lastHandled = key;

    const href = routeForNotification(response.notification.request.content.data);
    if (href) router.push(href);
  }, [response, router]);

  return null;
}
