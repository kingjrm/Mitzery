import { EventEmitter } from "events";

export interface RealtimeSiteEvent {
  type: "announcements_updated" | "settings_updated" | "socials_updated";
  timestamp: string;
  popupId?: string | null;
}

const globalForBus = globalThis as unknown as {
  __mitzukiRealtimeBus?: EventEmitter;
};

function getBus(): EventEmitter {
  if (!globalForBus.__mitzukiRealtimeBus) {
    const emitter = new EventEmitter();
    emitter.setMaxListeners(500);
    globalForBus.__mitzukiRealtimeBus = emitter;
  }
  return globalForBus.__mitzukiRealtimeBus;
}

const EVENT_CHANNEL = "site-update";

export function publishSiteUpdate(
  type: RealtimeSiteEvent["type"],
  popupId?: string | null
) {
  const payload: RealtimeSiteEvent = {
    type,
    timestamp: new Date().toISOString(),
    popupId: popupId ?? null,
  };
  getBus().emit(EVENT_CHANNEL, payload);
}

export function subscribeSiteUpdates(
  listener: (event: RealtimeSiteEvent) => void
): () => void {
  const bus = getBus();
  bus.on(EVENT_CHANNEL, listener);
  return () => {
    bus.off(EVENT_CHANNEL, listener);
  };
}
