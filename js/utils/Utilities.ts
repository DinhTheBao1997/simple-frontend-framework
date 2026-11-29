class Utilities {
    static callFunction<T = any>(func: Callback<T> | undefined, thisArg: any, argsArray: any[] = []) {
        if (typeof func === "function") {
            return func.apply(thisArg, argsArray);
        }
        return undefined;
    }
    static getter(instance: any, key: any) {
        if (key === null || key === undefined || key === "") return undefined;
        return instance[key];
    }
    static setter(instance: any, key: any, value: any) {
        if (key === null || key === undefined || key === "") return;
        instance[key] = value;
    }
}