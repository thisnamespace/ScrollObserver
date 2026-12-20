# Scroll Observer
[![NPM Version][npm-image]][npm-url]
[![Build Status][building-image]][scroll-url]
[![Downloads Stats][npm-downloads]][npm-url]


Turn any container into an infinite scroll container or fire a function when reaching a particular part of a web page.

It's a React component that calls your callback when it scrolls into view. Put it at the end of a list and the callback loads the next rows. Put it anywhere else on a page and the callback runs when the reader gets that far.

## Installation

```sh
npm install @thisnamespace/scrollobserver --save
```

## Usage example

Say you have hundreds of rows and want to load 15 at a time. Render the rows, then put `ScrollObserver` after them. When it scrolls into view the callback fires, and you fetch the next 15. Once everything has been fetched, set `loadMore` to `false` and the callback stops firing.

```jsx
import ScrollObserver from '@thisnamespace/scrollobserver';

<div>
    <ul>
        <li></li>
        ...
    </ul>
    <ScrollObserver callback={fetchMoreRows} loadMore={true} />
</div>
```

Works with React 16.8 and later, including 17, 18 and 19. TypeScript types are included.

## Props

Every prop is optional.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `callback` | `() => void` | none | Called when the observer scrolls into view while `loadMore` is true. |
| `loadMore` | `boolean` | `false` | Set to `false` to stop the callback firing. |
| `rootMargin` | `string` | `"0px"` | Margin around the scroll container. `"200px"` fires the callback 200px before the observer is on screen. |
| `root` | `Element` or `null` | `null` | Scroll container to observe against. `null` is the browser viewport. |
| `threshold` | `number` or `number[]` | `[0.1, 0.5, 1.0]` | Passed to `IntersectionObserver`. |
| `className`, `style` | | none | Applied to the observer's `div`. |
| `oncePerVisit` | `boolean` | `false` | See "How often the callback fires". |
| `recheckKey` | any | none | See below. |

`root`, `rootMargin` and `threshold` are the [IntersectionObserver options](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/IntersectionObserver#options).

### Short pages and `recheckKey`

The callback fires when the observer scrolls into view. If a page of results is too short to push it back off screen, it never scrolls into view again and loading stops.

Pass `recheckKey` a value that changes after each load, such as the number of items. When it changes, the observer checks again and fires the callback if it is still on screen.

```jsx
<ScrollObserver
    callback={fetchMoreRows}
    loadMore={hasMore}
    recheckKey={rows.length}
/>
```

### How often the callback fires

By default the observer has no height, and the callback fires once each time it scrolls into view.

If you give it a height with `className` or `style`, the callback fires each time it crosses one of the three default thresholds while visible. In Chrome that was 3 calls on the way in and 2 on the way out. Set `oncePerVisit` to get one call each time it comes into view.

```jsx
<ScrollObserver
    callback={fetchMoreRows}
    loadMore={hasMore}
    style={{ height: 200 }}
    oncePerVisit
/>
```

In browsers without `IntersectionObserver` the component renders and does nothing.

## Hook

`useScrollObserver` does the same job for an element you render yourself. It returns a ref.

```jsx
import { useScrollObserver } from '@thisnamespace/scrollobserver';

function Rows({ rows, hasMore, fetchMoreRows }) {
    const ref = useScrollObserver({
        callback: fetchMoreRows,
        loadMore: hasMore,
        recheckKey: rows.length
    });

    return (
        <ul>
            {rows.map(row => <li key={row.id}>{row.name}</li>)}
            <li ref={ref} />
        </ul>
    );
}
```

It takes `callback`, `loadMore`, `root`, `rootMargin`, `threshold` and `recheckKey`, with the same meanings as the props above. Two things differ from the component:

- `loadMore` defaults to `true`, so `useScrollObserver({ callback })` works without it.
- The callback always fires once each time the element comes into view, whatever its height.

## What it reads, writes and sends

| | |
| --- | --- |
| Reads | Whether its own element is in view, from the browser's `IntersectionObserver`. Nothing else on the page |
| Writes | Nothing. No storage, no cookies, no global state. It renders one empty `div` (the component) or watches the element you attach its ref to (the hook) |
| Sends | Nothing. It makes no network requests. Whatever your callback fetches is up to your app |

In a browser without `IntersectionObserver`, or during server rendering, it does nothing and the callback never fires.

## Release History
* 0.2.0
    * New `useScrollObserver` hook
    * New optional `oncePerVisit` prop
    * Existing usage is unchanged
* 0.1.0
    * Supports React 17, 18 and 19 as well as 16.8+
    * New optional props: `rootMargin`, `root`, `threshold`, `className`, `style`, `recheckKey`
    * TypeScript types
    * No longer throws on unmount, or in browsers without `IntersectionObserver`
    * Existing usage is unchanged
* 0.0.9
    * Last release on the original build tooling
* 0.0.1
    * Work in progress, initial commit

## Meta

Michael Day – [thisnamespace.com](https://thisnamespace.com) – info@thisnamespace.com

Distributed under the MIT license. See ``LICENSE`` for more information.

[https://github.com/thisnamespace](https://github.com/thisnamespace/)

## Contributing

The source is TypeScript, in `src/index.tsx`. `npm run build` writes the published `index.js` (with Babel, through webpack) and `index.d.ts` (with `tsc`). Both are committed, and CI fails if they don't match the source. `npm run typecheck` checks the types without writing anything, and `npm test` builds and runs the tests.

1. Fork it (<https://github.com/thisnamespace/ScrollObserver/fork>)
2. Create your feature branch (`git checkout -b feature/fooBar`)
3. Commit your changes (`git commit -am 'Add some fooBar'`)
4. Push to the branch (`git push origin feature/fooBar`)
5. Create a new Pull Request

<!-- Markdown link & img dfn's -->
[npm-image]: https://img.shields.io/npm/v/@thisnamespace/scrollobserver.svg?style=flat-square
[npm-url]: https://www.npmjs.com/package/@thisnamespace/scrollobserver
[npm-downloads]: https://img.shields.io/npm/dm/@thisnamespace/scrollobserver.svg?style=flat-square
[building-image]: https://img.shields.io/github/actions/workflow/status/thisnamespace/ScrollObserver/ci.yml?branch=main&style=flat-square
[scroll-url]: https://github.com/thisnamespace/ScrollObserver
