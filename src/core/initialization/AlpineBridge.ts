declare const Alpine: any;

/**
 * Cầu nối giữa component của framework và Alpine.js.
 *
 * - Mỗi elementRef của component được gắn `x-data="$sff"` → scope Alpine của phần tử đó
 *   CHÍNH LÀ instance component (field/method/getter dùng được trong x-text, @click, x-show...).
 * - Alpine bọc instance trong reactive proxy. Framework phải gọi method qua cùng proxy đó
 *   (AlpineBridge.reactive) thì thay đổi state mới làm Alpine re-render.
 */
class AlpineBridge {
    private static readonly components = new WeakMap<Element, IComponent>();

    static get enabled(): boolean {
        return typeof Alpine !== "undefined";
    }

    /** Gắn component vào elementRef để Alpine dùng làm scope. Gọi trước khi attach vào DOM. */
    static register(component: IComponent) {
        const el = component.elementRef;
        AlpineBridge.components.set(el, component);
        if (!el.hasAttribute("x-data")) {
            el.setAttribute("x-data", "$sff");
        }
    }

    static componentOf(el: Element): IComponent | undefined {
        return AlpineBridge.components.get(el);
    }

    /** Proxy reactive của component (cùng proxy mà Alpine dùng). Không có Alpine → trả về chính nó. */
    static reactive<T extends object>(component: T): T {
        return AlpineBridge.enabled ? Alpine.reactive(component) : component;
    }

    static registerMagic() {
        Alpine.magic("sff", (el: Element) => AlpineBridge.componentOf(el));
    }
}

// Script framework chạy trước Alpine (Alpine được load với `defer`) → đăng ký qua alpine:init.
// Nếu Alpine đã chạy rồi thì đăng ký luôn.
if (AlpineBridge.enabled) {
    AlpineBridge.registerMagic();
} else {
    document.addEventListener("alpine:init", () => AlpineBridge.registerMagic());
}
