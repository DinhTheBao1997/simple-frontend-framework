class DOMUtils {
    static removeChildNodes(parentElement: Element | null | undefined) {
        if (parentElement === null || parentElement === undefined) return;
        Utilities.callFunction(parentElement.replaceChildren, parentElement);
    }
}