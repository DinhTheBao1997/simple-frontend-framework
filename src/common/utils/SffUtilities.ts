class SffUtilities {
    static callFunction<T>(func: Callback<T> | string | null | undefined, thisArg: any, argsArray: any[] = []) {
        if (typeof thisArg !== "object" || thisArg === null || thisArg === undefined) {
            return undefined;
        }
        if (func === null || func === undefined) {
            return undefined;
        }
        const callback: Callback<T> = typeof func === "function" ? func : thisArg[func];
        if (typeof callback !== "function") {
            return undefined;
        }
        return callback.apply(thisArg, argsArray);
    }

    static getter(instance: any, key: any) {
        if (key === null || key === undefined || key === "") return undefined;
        return instance[key];
    }

    static getClassName(instance: any) {
        const proto = instance.__proto__ ?? instance.prototype;
        if (!proto) return undefined;
        return proto?.constructor?.name;
    }

    static setter(instance: any, key: any, value: any) {
        if (key === null || key === undefined || key === "") return;
        instance[key] = value;
    }

    static generateRandomId(length: number = 10) {
        let result = "";
        const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        const charactersLength = characters.length;
        let counter = 0;
        while (counter < length) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));;
            counter += 1;
        }
        return result;
    }
}