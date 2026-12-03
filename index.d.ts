import { Component } from 'react';
import type { CSSProperties, ReactElement } from 'react';
export interface ScrollObserverOptions {
    /** Called when the observed element scrolls into view while `loadMore` is true. */
    callback?: () => void;
    /** Set to false to stop `callback` firing, e.g. when there is nothing left to load. */
    loadMore?: boolean;
    /** Scroll container to observe against. Defaults to the browser viewport. */
    root?: Element | null;
    /** Margin around the root, in CSS margin syntax. Defaults to `"0px"`. */
    rootMargin?: string;
    /** Visibility ratios that trigger a check. Defaults to `[0.1, 0.5, 1.0]`. */
    threshold?: number | number[];
    /**
     * When this value changes, the observer checks again and fires `callback`
     * if the element is still on screen. Pass something that changes after
     * each load, such as the number of loaded items.
     */
    recheckKey?: unknown;
}
export interface ScrollObserverProps extends ScrollObserverOptions {
    /**
     * Call `callback` once each time the element comes into view, instead of
     * on every threshold it crosses. Only matters if you give the element a
     * height. Defaults to false.
     */
    oncePerVisit?: boolean;
    className?: string;
    style?: CSSProperties;
}
declare class ScrollObserver extends Component<ScrollObserverProps> {
    private readonly cmpRef;
    private observer;
    constructor(props: ScrollObserverProps);
    componentDidMount(): void;
    componentDidUpdate(prevProps: ScrollObserverProps): void;
    componentWillUnmount(): void;
    private connect;
    private disconnect;
    private readonly onIntersecting;
    render(): ReactElement;
}
/**
 * Hook version of ScrollObserver. Returns a ref to attach to the element to
 * observe. Takes the same options as the component. `loadMore` defaults to
 * true, and `callback` runs once each time the element comes into view.
 *
 * ```tsx
 * const ref = useScrollObserver({ callback: fetchMore, loadMore: hasMore });
 * return <div ref={ref} />;
 * ```
 */
export declare function useScrollObserver<T extends Element = Element>(options?: ScrollObserverOptions): (node: T | null) => void;
export default ScrollObserver;
