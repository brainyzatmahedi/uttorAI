import { and, asc, eq, isNull } from 'drizzle-orm';
import {
  pendingTenants,
  withTenant,
  type TenantTransaction,
} from '../../../db/tenant';
import { deadLetters, inbox, outbox } from './schema';

export type EventRef = { companyId: string; eventId: string };
export type DomainEvent = EventRef & {
  topic: string;
  payload: Record<string, unknown>;
};
export interface EventBus {
  publish(
    tx: TenantTransaction,
    event: Pick<DomainEvent, 'topic' | 'payload'>,
  ): Promise<EventRef>;
}
export const eventBus: EventBus = {
  async publish(tx, { topic, payload }) {
    const [ref] = await tx
      .insert(outbox)
      .values({ companyId: tx.companyId, topic, payload })
      .returning({ companyId: outbox.companyId, eventId: outbox.eventId });
    return ref;
  },
};

// A crash after enqueue but before commit can cause another delivery.
// Hold only a bounded batch and skip rows another poller is dispatching.
export async function dispatchPending(
  key: string,
  enqueue: (ref: EventRef) => Promise<void>,
) {
  for (const companyId of await pendingTenants(key)) {
    await withTenant(companyId, async (tx) => {
      const rows = await tx
        .select({ eventId: outbox.eventId, companyId: outbox.companyId })
        .from(outbox)
        .where(isNull(outbox.publishedAt))
        .orderBy(asc(outbox.createdAt))
        .limit(25)
        .for('update', { skipLocked: true });
      for (const ref of rows) {
        await enqueue(ref);
        await tx
          .update(outbox)
          .set({ publishedAt: new Date() })
          .where(eq(outbox.eventId, ref.eventId));
      }
    });
  }
}

export type EventHandler = (
  tx: TenantTransaction,
  event: DomainEvent,
) => Promise<void>;
export function consumeOnce(
  ref: EventRef,
  consumer: string,
  handle: EventHandler,
) {
  return withTenant(ref.companyId, async (tx) => {
    const [event] = await tx
      .select()
      .from(outbox)
      .where(
        and(
          eq(outbox.eventId, ref.eventId),
          eq(outbox.companyId, ref.companyId),
        ),
      );
    if (!event) throw Error('Unknown event');
    const claimed = await tx
      .insert(inbox)
      .values({ companyId: tx.companyId, eventId: event.eventId, consumer })
      .onConflictDoNothing()
      .returning();
    if (!claimed.length) return false;
    await handle(tx, event);
    return true;
  });
}
export async function recordDeadLetter(ref: EventRef, attempts: number) {
  await withTenant(ref.companyId, async (tx) => {
    await tx
      .insert(deadLetters)
      .values({ companyId: tx.companyId, eventId: ref.eventId, attempts })
      .onConflictDoNothing();
  });
}
