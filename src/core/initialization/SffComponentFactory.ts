class SffComponentFactory {
    static createComponent(Component: ClassConstructor<IComponent>, options: ComponentFactoryConfig.ComponentOptions = {}) {
        const lifecycleHooks = options.lifecycleHooks ?? [];
        const component = SffComponentFactory.construct(Component, options);
        SffComponentFactory.callLifecycleHook(lifecycleHooks, component, "onInit");
        component.elementRef = SffComponentFactory.createElementRef(component, options);
        AlpineBridge.register(component);
        SffComponentFactory.addComponentHtmlTemplate(component);
        SffComponentFactory.callLifecycleHook(lifecycleHooks, component, "onViewInit");
        SffComponentFactory.addEventListener(component);
        SffComponentFactory.callLifecycleHook(lifecycleHooks, component, "onAfterInit");
        return component;
    }

    static attach(parentElement: Element | null | undefined, component: IComponent) {
        if (parentElement === null || parentElement === undefined) return;
        parentElement.append(component.elementRef);
    }

    static construct(Component: ClassConstructor<IComponent>, options: ComponentFactoryConfig.ComponentOptions) {
        const componentArgs = options.componentArgs ?? [];
        const injectors = SffObjectUtils.entries(options.elementInjector);
        const component = new Component(...componentArgs);
        for (const [k, v] of injectors) {
            SffUtilities.setter(component, k, v);
        }
        return component;
    }

    static createElementRef(component: IComponent, options: ComponentFactoryConfig.ComponentOptions) {
        const selector = component.selector;
        const elementRef = options?.elementRef ? options?.elementRef : document.createElement(selector);
        return elementRef;
    }

    static addComponentHtmlTemplate(component: IComponent) {
        const html = component.getHtmlTemplate();
        component.elementRef.innerHTML = html;
    }

    static callLifecycleHook(hooks: LifecycleHook[], component: IComponent, hook: LifecycleHook) {
        if (hooks.includes(hook)) {
            SffUtilities.callFunction(hook, AlpineBridge.reactive(component));
        }
    }

    static addEventListener(component: IComponent) {
        const elementRef = component.elementRef;
        const childs = elementRef.querySelectorAll('*');
        for (const child of childs) {
            const attributes = child.attributes;
            for (const attribute of attributes) {
                const {name, value} = attribute;
                const tag = child.localName;
                if (!HTMLDefaultElements.isHTMLDefaultElement(tag)) {
                    continue;
                }
                if (name.startsWith("(") && name.endsWith(")")) {
                    const eventName = name.slice(1, name.length - 1);
                    if (`on${eventName}` in child) {
                        const callback = SffInitializationUtils.getEventCallback(component, value);
                        child.addEventListener(eventName, callback);
                        child.removeAttributeNode(attribute);
                    }
                }
            }
        }
    }
}