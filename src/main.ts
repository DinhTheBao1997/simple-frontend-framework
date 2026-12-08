class ChildComponent implements IComponent {
    readonly elementRef: HTMLElement;
    readonly valueChange: SffEventEmitter<any>;
    constructor(elementRef: HTMLElement) {
        this.elementRef = elementRef;
        this.valueChange = new SffEventEmitter();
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
        <div class="container">
            <!-- Alpine đọc trực tiếp field/method của component -->
            <p>Count: <span x-text="count"></span></p>
            <button @click="count++">+1 (Alpine)</button>
            <button (click)="increase()">+1 (framework)</button>
            <p x-show="count >= 3">Đã bấm từ 3 lần trở lên</p>
        </div>
        <ChildComponent (valueChange)="doClick($event)" class="container"><h1>Xin chào</h1></ChildComponent>
        `;
    }
    count = 0;
    increase() {
        this.count++;
    }
    doClick(event: Event) {
        console.log(event)
    }

}

const routes: Record<string, SffRoutingConfig> = {
    main: {
        parentSelector: "app-root",
        MainComponent: App,
        ChildComponents: [ChildComponent, SffInputComponent],
    }
}
document.addEventListener("DOMContentLoaded", function() {
    const  routingService = new SffRoutingService();
    routingService.addRoutes(routes);
    const service = new SffInitializationService(routingService);
    const dependencies = new Map();
    dependencies.set("initializationService", service);
    service.initRoute("main", document, dependencies);
    document.createElement("div")
});