class InitializationUtils {
    /** Cú pháp output: `method` hoặc `method(a, 'literal', $event)` */
    private static readonly OUTPUT_PATTERN = /^(\w+)\s*(?:\(([^)]*)\))?$/;

    static bindingInputBetweenComponents(parentComponent: IComponent, childComponent: IComponent) {
        const inputs = InitializationUtils.getInputAttributes(childComponent.elementRef);
        for (const [key, value] of Object.entries(inputs)) {
            const inputValue = InitializationUtils.processInputValue(parentComponent, value);
            Utilities.setter(childComponent, key, inputValue);
        }
    }

    static bindingOutputBetweenComponents(parentComponent: IComponent, childComponent: IComponent) {
        const outputs = InitializationUtils.getOutputAttributes(childComponent.elementRef)
        for (const [eventName, eventValue] of Object.entries(outputs)) {
            InitializationUtils.processEventEmitter(parentComponent, childComponent, eventName, eventValue);
        }
    }

    static setRefValuable(parentComponent: IComponent, childComponent: IComponent) {
        const ref = childComponent.elementRef.getAttribute("ref");
        if (ref) {
            Utilities.setter(parentComponent, ref, childComponent);
        }
    }

    private static getInputAttributes(elementRef: HTMLElement | Element) {
        const result: Record<string, string> = {};
        for (const { name, value } of elementRef.attributes) {
            if (name.startsWith("[") && name.endsWith("]")) {
                result[_.camelCase(name.slice(1, -1))] = value;
            }
        }
        return result;
    }

    private static getOutputAttributes(elementRef: HTMLElement | Element) {
        const result: Record<string, string> = {};
        for (const { name, value } of elementRef.attributes) {
            if (name.startsWith("(") && name.endsWith(")")) {
                result[_.camelCase(name.slice(1, -1))] = value;
            }
        }
        return result;
    }

    private static processInputValue(parentComponent: IComponent, value: string) {
        if (typeof value !== "string" || ObjectUtils.isEmpty(value)) {
            return value;
        }
        const trimmed = value.trim();
        const literal = InitializationUtils.parseStringLiteral(trimmed);
        if (literal !== undefined) return literal;
        if (trimmed === "true") return true;
        if (trimmed === "false") return false;
        return Utilities.getter(parentComponent, trimmed);
    }

    private static parseStringLiteral(trimmed: string) {
        if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
            return trimmed.slice(1, -1);
        }
        return undefined;
    }

    private static processEventEmitter(parentComponent: IComponent, childComponent: IComponent, eventName: string, method: string) {
        const matches = method.match(InitializationUtils.OUTPUT_PATTERN);
        if (!matches) {
            console.warn(`Attribute không hợp lệ: ${method}`);
            return;
        }
        const [, methodName, paramStr] = matches;
        const fn: Callback<any> = Utilities.getter(parentComponent, methodName);
        if (typeof fn !== "function") {
            console.warn(`Method không tồn tại: ${methodName}(${method})`);
            return;
        }

        const eventListenerName = `on${eventName[0].toUpperCase()}${eventName.slice(1)}`;
        const eventListener$ = Utilities.getter(childComponent, eventListenerName);
        if (typeof eventListener$?.subscribe !== "function") {
            console.warn(`Component không có EventEmitter "${eventListenerName}"`, childComponent);
            return;
        }
        const resolvers = InitializationUtils.parseParams(paramStr, parentComponent);
        return eventListener$.subscribe((evt: any) => {
            fn.apply(parentComponent, resolvers.map((resolve) => resolve(evt)));
        });
    }

    private static parseParams(paramStr: string, parentComponent: IComponent) {
        if (!paramStr) return [];
        return paramStr
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean)
            .map((p) => {
                if (p === "$event") return (evt: any) => evt;
                const literal = InitializationUtils.parseStringLiteral(p);
                if (literal !== undefined) return () => literal;
                return () => Utilities.getter(parentComponent, p) ?? p;
            });
    }
}