import React, { Component, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactElement, RefObject } from 'react'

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

const DEFAULT_ROOT_MARGIN = '0px'
const DEFAULT_THRESHOLD = [0.1, 0.5, 1.0]

// Compare by value so an inline array like threshold={[0, 1]} doesn't
// rebuild the observer on every render.
const sameThreshold = (a: ScrollObserverOptions['threshold'], b: ScrollObserverOptions['threshold']) => String(a) === String(b)

// Observes node and calls onVisible when it comes into view. onVisible
// returns true if it ran the user's callback. Returns null where there is
// nothing to observe.
//
// By default onVisible runs on every threshold crossed while the node is
// visible, which is how the component has always behaved. With
// oncePerVisit, it stops after the callback has run and starts again once
// the node has left the view and come back, so a node tall enough to cross
// several thresholds gives one callback per visit.
function watch(
  node: Element | null,
  options: ScrollObserverOptions,
  onVisible: () => boolean,
  oncePerVisit: boolean | undefined
): IntersectionObserver | null {
  if (!node || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  const {
    root = null,
    rootMargin = DEFAULT_ROOT_MARGIN,
    threshold = DEFAULT_THRESHOLD
  } = options;
  let fired = false;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!oncePerVisit) {
        if (entries[0].isIntersecting) {
          onVisible();
        }
        return;
      }
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          fired = false;
        } else if (!fired) {
          fired = onVisible() === true;
        }
      });
    },
    { root, rootMargin, threshold }
  )
  observer.observe(node);
  return observer;
}

class ScrollObserver extends Component<ScrollObserverProps> {
  // Type-only declarations: Babel removes them, so the built bundle is the same
  // as when this file was JavaScript.
  private declare readonly cmpRef: RefObject<HTMLDivElement>;
  private declare observer: IntersectionObserver | null;

  constructor(props: ScrollObserverProps) {
    super(props);
    this.cmpRef = React.createRef();
  }

  componentDidMount() {
    this.connect();
  }

  componentDidUpdate(prevProps: ScrollObserverProps) {
    const { root, rootMargin, threshold, recheckKey, oncePerVisit } = this.props;
    if (
      prevProps.root !== root ||
      prevProps.oncePerVisit !== oncePerVisit ||
      prevProps.rootMargin !== rootMargin ||
      !sameThreshold(prevProps.threshold, threshold) ||
      prevProps.recheckKey !== recheckKey
    ) {
      // A new observer reports the element's current state, so the
      // callback fires again if it is still on screen.
      this.disconnect();
      this.connect();
    }
  }

  componentWillUnmount() {
    this.disconnect();
  }

  private connect() {
    this.observer = watch(
      this.cmpRef.current,
      this.props,
      this.onIntersecting,
      this.props.oncePerVisit
    );
  }

  private disconnect() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  private readonly onIntersecting = () => {
    if (this.props.loadMore){
      if (this.props.callback){
        this.props.callback();
        return true;
      }
    }
    return false;
  }

  // Typed as ReactElement, which every @types/react version has, so the
  // generated index.d.ts works for React 16 and 17 users too.
  render(): ReactElement {
    const { className, style } = this.props;
    return (
      <div ref={this.cmpRef} className={className} style={style} />
    )
  }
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
export function useScrollObserver<T extends Element = Element>(
  options: ScrollObserverOptions = {}
): (node: T | null) => void {
  const { callback, loadMore = true, root, rootMargin, threshold, recheckKey } = options;
  const [node, setNode] = useState<T | null>(null);

  // Read the newest callback and loadMore when the observer fires, without
  // rebuilding the observer each time they change.
  const latest = useRef<Pick<ScrollObserverOptions, 'callback' | 'loadMore'> | null>(null);
  latest.current = { callback, loadMore };

  const thresholdKey = String(threshold);

  useEffect(() => {
    const observer = watch(node, { root, rootMargin, threshold }, () => {
      // Set on every render, before any effect runs.
      const current = latest.current!;
      if (current.loadMore && current.callback) {
        current.callback();
        return true;
      }
      return false;
    }, true);
    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [node, root, rootMargin, thresholdKey, recheckKey]);

  return setNode;
}

export default ScrollObserver;
