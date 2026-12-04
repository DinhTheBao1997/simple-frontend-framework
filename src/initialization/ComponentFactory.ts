class ComponentFactory {
    static createComponent(Component: ClassConstructor<IComponent>, options: ComponentFactoryConfig.ComponentOptions = {}) {
        const lifecycleHooks = options.lifecycleHooks ?? [];
        const component = ComponentFactory.construct(Component, options);
        ComponentFactory.callLifecycleHook(lifecycleHooks, component, "onInit");
        component.elementRef = ComponentFactory.createElementRef(component, options);
        ComponentFactory.addComponentHtmlTemplate(component);
        ComponentFactory.callLifecycleHook(lifecycleHooks, component, "onViewInit");
        ComponentFactory.addEventListener(component);
        ComponentFactory.callLifecycleHook(lifecycleHooks, component, "onAfterInit");
        return component;
    }

    static attach(parentElement: Element | null | undefined, component: IComponent) {
        if (parentElement === null || parentElement === undefined) return;
        parentElement.append(component.elementRef);
    }

    static construct(Component: ClassConstructor<IComponent>, options: ComponentFactoryConfig.ComponentOptions) {
        const componentArgs = options.componentArgs ?? [];
        const injectors = ObjectUtils.entries(options.elementInjector);
        const component = new Component(...componentArgs);
        for (const [k, v] of injectors) {
            Utilities.setter(component, k, v);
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
            Utilities.callFunction(hook, component);
        }
    }

    static addEventListener(component: IComponent) {
        const elementRef = component.elementRef;
        const childs = elementRef.querySelectorAll('*');
        for (const child of childs) {
            const attributes = child.attributes;
            for (const attribute of attributes) {
                const {name, value} = attribute;
                if (name.startsWith("(") && name.endsWith(")")) {
                    const eventName = name.slice(1, name.length - 1);
                    const callback = InitializationUtils.getEventCallback(component, value);
                    const tag = child.localName;
                    const isRegisteredCustomElement = Boolean(customElements.get(tag));
                    console.log([tag, isRegisteredCustomElement])
                    if (`on${eventName}` in child) {
                        child.addEventListener(eventName, callback);
                        child.removeAttributeNode(attribute);
                    }
                }
            }
        }
    }
}