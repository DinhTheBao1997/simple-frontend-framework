class RoutingConfig {
    parentSelector: string;
    MainComponent: CLassConstructor<IComponent>;
    ChildComponents: CLassConstructor<IComponent>[];
    constructor(parentSelector: string, MainComponent: CLassConstructor<IComponent>, ChildComponents: CLassConstructor<IComponent>[]) {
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
    constructor(routingService: RoutingService) {
        this.routingService = routingService;
    }

    initRoute(route: string, rootElement: Element | Document) {
        const routeConfig = this.routingService.getRoute(route);
        const parentElement = rootElement.querySelector(routeConfig.parentSelector);
        const component = ComponentFactory.createComponent(routeConfig.MainComponent);
        DOMUtils.removeChildNodes(parentElement);
        ComponentFactory.attach(parentElement, component);
    }
}