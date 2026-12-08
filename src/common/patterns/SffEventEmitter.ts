class SffEventEmitter<T> {
    private readonly subscribers: Callback<T>[];
    constructor() {
        this.subscribers = [];
    }

    next(...args: any[]) {
        for (const subscriber of this.subscribers) {
            subscriber.apply(null, args);
        }
    }

    subscribe(next: Callback<T>): void {
        this.subscribers.push(next);
    }

    complete() {
        while (this.subscribers.length != 0) {
            this.subscribers.pop();
        }
    }
}