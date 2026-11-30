import $ from 'jquery';

export async function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function waitForElement(selectorFn: () => JQuery<HTMLElement>, delay: number = 1000, timeout?: number): Promise<JQuery<HTMLElement>> {
    const startTime = Date.now();
    return new Promise((resolve, reject) => {
        const checkForElement = () => {
            const element = selectorFn();
            if (element.length > 0) {
                resolve(element);
            } else if (timeout && Date.now() - startTime >= timeout) {
                reject(new Error(`Element not found within ${timeout}ms`));
            } else {
                setTimeout(checkForElement, delay);
            }
        };
        checkForElement();
    });
}
