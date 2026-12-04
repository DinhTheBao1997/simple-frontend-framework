class ChildComponent implements IComponent {
    readonly elementRef: HTMLElement;
    readonly valueChange: EventEmitter<any>;
    constructor(elementRef: HTMLElement) {
        this.elementRef = elementRef;
        this.valueChange = new EventEmitter();
    }
    selector = "ChildComponent";
    getHtmlTemplate(...args: any[]): string {
        return this.htmlTemplate;
    }
    htmlTemplate = `
        <form class="form-style">
            <sff-input [type]="'date'" (change)="doChange($event)"></sff-input>
        </form>`;
    doChange($event: Event) {
        console.log($event)
        this.valueChange.next($event.target)
    }
}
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
        <ChildComponent (valueChange)="doClick($event)" class="container"><h1>Xin chào</h1></ChildComponent>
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
        ChildComponents: [ChildComponent, SffInputComponent],
    }
}
document.addEventListener("DOMContentLoaded", function() {
    const  routingService = new RoutingService();
    routingService.addRoutes(routes);
    const service = new InitializationService(routingService);
    const dependencies = new Map();
    dependencies.set("initializationService", service);
    service.initRoute("main", document, dependencies);
    document.createElement("div")
});