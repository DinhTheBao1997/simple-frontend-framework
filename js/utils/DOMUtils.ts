class DOMUtils {
    static removeChildNodes(parentElement: Element | null | undefined) {
        if (parentElement === null || parentElement === undefined) return;
        Utilities.callFunction(parentElement.replaceChildren, parentElement);
    }

    static addEventListener<K extends keyof HTMLElementEventMap>(element: Element | undefined, type: K, listener: (ev: HTMLElementEventMap[K]) => any): void {
        if (element === null || element === undefined) return;
        element.addEventListener(type, (e: any) => listener(e));
    }

    static escapeHtml(v: string) {
        return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
}