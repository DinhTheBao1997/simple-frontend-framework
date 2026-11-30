declare type CLassConstructor<T> = new (...args: any[]) => T;
declare type Callback<T> = (...args: any[]) => T;
declare type LifecycleHook = "onInit" | "onViewInit" | "onAfterInit";
declare interface IComponent {
    selector: string;
    elementRef: HTMLElement | Element;
    onInit?(): void;
    getHtmlTemplate(...args: any[]): string;
    onViewInit?(): void;
    onAfterInit?(): void;
}
declare namespace ComponentFactoryConfig {
    export interface ComponentOptions {
        componentArgs?: any[];
        elementInjector?: Record<string, any> | Map<string, any>;
        lifecycleHooks?: LifecycleHook[];
        elementRef?: HTMLElement | Element;
    }
}