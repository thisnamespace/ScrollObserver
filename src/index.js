import React, { Component, useEffect, useRef, useState } from 'react'

const DEFAULT_ROOT_MARGIN = '0px'
const DEFAULT_THRESHOLD = [0.1, 0.5, 1.0]

// Compare by value so an inline array like threshold={[0, 1]} doesn't
// rebuild the observer on every render.
const sameThreshold = (a, b) => String(a) === String(b)

// Observes node and calls onVisible when it comes into view. onVisible
// returns true if it ran the user's callback. Returns null where there is
// nothing to observe.
//
// By default onVisible runs on every threshold crossed while the node is
// visible, which is how the component has always behaved. With
// oncePerVisit, it stops after the callback has run and starts again once
// the node has left the view and come back, so a node tall enough to cross
// several thresholds gives one callback per visit.
function watch(node, options, onVisible, oncePerVisit) {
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

class ScrollObserver extends Component {
  constructor(props) {
    super(props);
    this.cmpRef = React.createRef();
  }

  componentDidMount() {
    this.connect();
  }

  componentDidUpdate(prevProps) {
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

  connect() {
    this.observer = watch(
      this.cmpRef.current,
      this.props,
      this.onIntersecting,
      this.props.oncePerVisit
    );
  }

  disconnect() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  onIntersecting = () => {
    if (this.props.loadMore){
      if (this.props.callback){
        this.props.callback();
        return true;
      }
    }
    return false;
  }

  render() {
    const { className, style } = this.props;
    return (
      <div ref={this.cmpRef} className={className} style={style} />
    )
  }
}

// Hook version. Returns a ref to attach to the element you want observed:
//
//   const ref = useScrollObserver({ callback: fetchMore, loadMore: hasMore });
//   return <div ref={ref} />;
//
// Takes the same options as the component's props, with two differences:
// loadMore defaults to true, so useScrollObserver({ callback }) fires
// without it, and the callback always runs once per visit.
export function useScrollObserver(options = {}) {
  const { callback, loadMore = true, root, rootMargin, threshold, recheckKey } = options;
  const [node, setNode] = useState(null);

  // Read the newest callback and loadMore when the observer fires, without
  // rebuilding the observer each time they change.
  const latest = useRef(null);
  latest.current = { callback, loadMore };

  const thresholdKey = String(threshold);

  useEffect(() => {
    const observer = watch(node, { root, rootMargin, threshold }, () => {
      const current = latest.current;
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
