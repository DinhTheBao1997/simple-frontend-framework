
class App implements IComponent {
    readonly elementRef: HTMLElement;
    constructor(elementRef: HTMLElement) {
        this.elementRef = elementRef;
    }
    selector = "app";
    getHtmlTemplate() {
        return `
        <div (click)="doClick($event)" class="container">
            <h1>Xin chào</h1>
        </div>
        <div (click1)="doClick($event)" class="container"><h1>Xin chào</h1></div>
        `;
    }
    doClick(event: Event) {
        console.log(event)
    }
}

const routes: Record<string, RoutingConfig> = {
    main: {
        parentSelector: "app-root",
        MainComponent: App,
        ChildComponents: [],
    }
}
document.addEventListener("DOMContentLoaded", function() {
    const  routingService = new RoutingService();
    routingService.addRoutes(routes);
    const service = new InitializationService(routingService);
    service.initRoute("main", document);
});