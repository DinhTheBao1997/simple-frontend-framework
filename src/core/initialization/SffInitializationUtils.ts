class SffInitializationUtils {
    /** Cú pháp output: `method` hoặc `method(a, 'literal', $event)` */
    private static readonly OUTPUT_PATTERN = /^(\w+)\s*(?:\(([^)]*)\))?$/;

    private static defaultMethod(msg: string) {
        console.warn(msg);
    }

    static bindingInputBetweenComponents(parentComponent: IComponent, childComponent: IComponent) {
        const inputs = SffInitializationUtils.getInputAttributes(childComponent.elementRef);
        for (const [key, value] of Object.entries(inputs)) {
            const inputValue = SffInitializationUtils.processInputValue(parentComponent, value);
            SffUtilities.setter(childComponent, key, inputValue);
        }
    }

    static bindingOutputBetweenComponents(parentComponent: IComponent, childComponent: IComponent) {
        const outputs = SffInitializationUtils.getOutputAttributes(childComponent.elementRef);
        for (const [eventName, eventValue] of Object.entries(outputs)) {
            const r = SffInitializationUtils.processEventEmitter(parentComponent, childComponent, eventName, eventValue);
            if (r === 1) childComponent.elementRef.removeAttribute(`(${eventName})`);
        }
    }

    static setRefValuable(parentComponent: IComponent, childComponent: IComponent) {
        const ref = childComponent.elementRef.getAttribute("ref");
        if (ref) {
            SffUtilities.setter(parentComponent, ref, childComponent);
        }
    }

    static parseStringLiteral(trimmed: string) {
        if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
            return trimmed.slice(1, -1);
        }
        return undefined;
    }

    static parseParams(paramStr: string, component: IComponent) {
        if (!paramStr) return [];
        return paramStr
            .split(",")
            .map((p) => p.trim())
            .map((p) => {
                if (p === "$event") return (evt: any) => evt;
                const literal = SffInitializationUtils.parseStringLiteral(p);
                if (literal !== undefined) return () => literal;
                return () => SffUtilities.getter(component, p) ?? p;
            });
    }

    
    static getEventCallback(component: IComponent, method: string) {
        const matches = method.match(SffInitializationUtils.OUTPUT_PATTERN);
        if (!matches) {
            return (...args: any[]) => console.warn(`Method không tồn tại: ${SffUtilities.getClassName(component)} ${method}`);
        }
        const [, methodName, paramStr] = matches;
        const fn: Callback<any> = SffUtilities.getter(component, methodName);
        if (typeof fn !== "function") {
            return (...args: any[]) => console.warn(`Method không tồn tại: ${SffUtilities.getClassName(component)} ${method}`);
        }
        const resolvers = SffInitializationUtils.parseParams(paramStr, component);
        return (evt: any) => {
            // Gọi qua reactive proxy để Alpine thấy thay đổi state và re-render
            fn.apply(AlpineBridge.reactive(component), resolvers.map((resolve) => resolve(evt)))
        };
    }

    private static processInputValue(parentComponent: IComponent, value: string) {
        if (typeof value !== "string" || SffObjectUtils.isEmpty(value)) {
            return value;
        }
        const trimmed = value.trim();
        const literal = SffInitializationUtils.parseStringLiteral(trimmed);
        if (literal !== undefined) return literal;
        if (trimmed === "true") return true;
        if (trimmed === "false") return false;
        return SffUtilities.getter(parentComponent, trimmed);
    }

    private static processEventEmitter(parentComponent: IComponent, childComponent: IComponent, eventName: string, method: string) {
        const fn: Callback<any> | undefined = SffInitializationUtils.getEventCallback(parentComponent, method);
        if (typeof fn !== "function") {
            console.warn(`Method không tồn tại: (${method})`);
            return 0;
        }
        for (const [field, eventListener$] of Object.entries(childComponent)) {
            if (!(eventListener$ instanceof SffEventEmitter)) {
                continue;
            }
            if (SffStringUtils.equalsIgnoreCase(eventName, field)) {
                eventListener$.subscribe((evt: any) => fn(evt));
                return 1;
            }
            if (SffStringUtils.equalsIgnoreCase(`on${eventName}`, field)) {
                console.log([eventListener$, eventName, field, parentComponent, method])
                eventListener$.subscribe((evt: any) => fn(evt));
                return 1;
            }
        }
        return 0;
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
}