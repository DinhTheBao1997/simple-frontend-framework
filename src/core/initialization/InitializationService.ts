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
        this.initChildComponents(mainComponent, routeConfig.ChildComponents ?? [], dependencies);
        DOMUtils.removeChildNodes(parentElement);
        ComponentFactory.attach(parentElement, mainComponent);
    }

    private initMainComponent(MainComponent: ClassConstructor<IComponent>, dependencies: Map<string, any>) {
        return ComponentFactory.createComponent(MainComponent, { elementInjector: dependencies });
    }

    /**
     * Khởi tạo các component con nằm TRỰC TIẾP trong template của `owner`.
     * Con của con được xử lý đệ quy với owner = con → binding luôn trỏ đúng component chứa template.
     */
    private initChildComponents(owner: IComponent, ChildComponents: ClassConstructor<IComponent>[], dependencies: Map<string, any>) {
        const allSelectors = this.getAllSelectors(ChildComponents);
        if (!allSelectors) return;

        // Chụp danh sách trước khi khởi tạo, vì render template của con sẽ thêm phần tử mới vào DOM
        const directChildren = Array.from(owner.elementRef.querySelectorAll<HTMLElement>(allSelectors))
            .filter((el) => this.isDirectChild(el, owner.elementRef, allSelectors));

        for (const childElement of directChildren) {
            const ChildComponentClass = ChildComponents.find((C) => childElement.matches(this.getSelector(C)!));
            if (ChildComponentClass) {
                this.initChildComponent(owner, ChildComponentClass, childElement, ChildComponents, dependencies);
            }
        }
    }

    private initChildComponent(
        owner: IComponent,
        ChildComponentClass: ClassConstructor<IComponent>,
        childElement: HTMLElement,
        ChildComponents: ClassConstructor<IComponent>[],
        dependencies: Map<string, any>,
    ) {
        const options = { elementRef: childElement };
        const childComponent = ComponentFactory.construct(ChildComponentClass, options);
        childComponent.elementRef = ComponentFactory.createElementRef(childComponent, options);
        InitializationUtils.bindingInputBetweenComponents(owner, childComponent);
        ComponentFactory.addComponentHtmlTemplate(childComponent);
        Utilities.callFunction("onInit", childComponent);
        InitializationUtils.setRefValuable(owner, childComponent);
        ComponentFactory.addEventListener(childComponent);
        InitializationUtils.bindingOutputBetweenComponents(owner, childComponent);

        // Template của con đã render → khởi tạo con của nó, owner = childComponent
        this.initChildComponents(childComponent, ChildComponents, dependencies);

        Utilities.callFunction("onAfterInit", childComponent);
    }

    /** el là con trực tiếp của host nếu giữa chúng không có thẻ component nào khác */
    private isDirectChild(el: HTMLElement, host: Element | HTMLElement, allSelectors: string): boolean {
        for (let node = el.parentElement; node && node !== host; node = node.parentElement) {
            if (node.matches(allSelectors)) return false;
        }
        return true;
    }

    private getAllSelectors(ChildComponents: ClassConstructor<IComponent>[]): string {
        return ChildComponents.map((C) => this.getSelector(C)).filter(Boolean).join(",");
    }

    private getSelector(ComponentClass: ClassConstructor<IComponent>) {
        const cache = this.selectorCache;
        if (!cache.has(ComponentClass)) {
            cache.set(ComponentClass, new ComponentClass().selector);
        }
        return cache.get(ComponentClass);
    }
}