export type EventHandler<TEvent> = (event: TEvent) => void | Promise<void>;

export class EventBus<TEvent extends { readonly type: string }> {
  private readonly handlers = new Map<TEvent['type'], Set<EventHandler<TEvent>>>();

  on(type: TEvent['type'], handler: EventHandler<TEvent>): () => void {
    const handlers = this.handlers.get(type) ?? new Set<EventHandler<TEvent>>();
    handlers.add(handler);
    this.handlers.set(type, handlers);

    return () => handlers.delete(handler);
  }

  async emit(event: TEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) ?? new Set<EventHandler<TEvent>>();
    await Promise.all([...handlers].map((handler) => handler(event)));
  }
}
