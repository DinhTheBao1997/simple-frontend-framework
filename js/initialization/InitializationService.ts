class RoutingConfig {
    parentSelector: string;
    MainComponent: ClassConstructor<IComponent>;
    ChildComponents: ClassConstructor<IComponent>[];
    constructor(parentSelector: string, MainComponent: ClassConstructor<IComponent>, ChildComponents: ClassConstructor<IComponent>[]) {
        this.parentSelector = parentSelector;
        this.MainComponent = MainComponent;
        this.ChildComponents = ChildComponents;
    }
}
class RoutingService {
    private readonly routes: Map<string, RoutingConfig>;
    constructor() {
        this.routes = new Map();
    }

    addRoute(route: string, routeConfig: RoutingConfig) {
        if (this.routes.has(route)) {
            console.warn(`Route ${route} already existed.`);
        }
        this.routes.set(route, routeConfig);
    }

    addRoutes(routes: Record<string, RoutingConfig>) {
        for (const [route, routeConfig] of Object.entries(routes)) {
            this.addRoute(route, routeConfig);
        }
    }

    getRoute(route: string): RoutingConfig {
        if (this.routes.has(route)) {
            return this.routes.get(route) as RoutingConfig;
        }
        throw new Error(`Route ${route} does not exist`);
    }
}
class InitializationService {
    private readonly routingService: RoutingService;
    private readonly selectorCache: WeakMap<any, string>;

    constructor(routingService: RoutingService) {
        this.routingService = routingService;
        this.selectorCache = new WeakMap();
    }

    initRoute(route: string, rootElement: Element | Document, dependencies: Map<string, any>) {
        const routeConfig = this.routingService.getRoute(route);
        const parentElement = rootElement.querySelector(routeConfig.parentSelector);
        const mainComponent = this.initMainComponent(routeConfig.MainComponent, dependencies);
        this.initChildComponents(mainComponent, routeConfig.ChildComponents, dependencies);
        DOMUtils.removeChildNodes(parentElement);
        ComponentFactory.attach(parentElement, mainComponent);
    }

    private initMainComponent(MainComponent: ClassConstructor<IComponent>, dependencies: Map<string, any>) {
        const component = ComponentFactory.createComponent(MainComponent, {elementInjector: dependencies});
        return component;
    }

    private initChildComponents(mainComponent: IComponent, ChildComponents: ClassConstructor<IComponent>[], dependencies: Map<string, any>) {
        for (const ChildComponentClass of ChildComponents ?? []) {
            this.initChildComponent(mainComponent, ChildComponentClass, dependencies);
        }
    }

    private initChildComponent(mainComponent: IComponent, ChildComponentClass: ClassConstructor<IComponent>, dependencies: Map<string, any>) {
        const selector = this.getSelector(ChildComponentClass);
        if (!selector) {
            console.warn("Child component không có selector", ChildComponentClass.name);
            return;
        }
        for (const childElement of mainComponent.elementRef.querySelectorAll(selector)) {
            const options = {elementRef: childElement};
            const childComponent = ComponentFactory.construct(ChildComponentClass, options);
            childComponent.elementRef = ComponentFactory.createElementRef(childComponent, options);
            InitializationUtils.bindingInputBetweenComponents(mainComponent, childComponent);
            ComponentFactory.addComponentHtmlTemplate(childComponent);
            Utilities.callFunction("onInit", childComponent);
            InitializationUtils.setRefValuable(mainComponent, childComponent);
            ComponentFactory.addEventListener(childComponent);
            InitializationUtils.bindingOutputBetweenComponents(mainComponent, childComponent);
            Utilities.callFunction("onAfterInit", childComponent);
        }
    }

    private getSelector(ComponentClass: ClassConstructor<IComponent>) {
        const cache = this.selectorCache;
        if (!cache.has(ComponentClass)) {
            cache.set(ComponentClass, new ComponentClass().selector);
        }
        return cache.get(ComponentClass);
    }
}