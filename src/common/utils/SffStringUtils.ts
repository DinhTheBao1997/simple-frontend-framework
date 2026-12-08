class SffStringUtils {
    static equalsIgnoreCase(str1: any, str2: any) {
        if (typeof str1 !== "string" || typeof str2 !== "string") return false;
        return str1.toLocaleLowerCase() === str2.toLocaleLowerCase();
    }
}