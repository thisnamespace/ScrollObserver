# Writing in this repository

Prose meant for people goes through the humanise skill before it is committed, when that skill is available. That covers READMEs and other docs, changelog entries, commit messages, pull request descriptions, and code comments longer than a line. Code, tests, config and short interface labels are exempt.

Without the skill, follow its main rules:

- Say what a change touches and what you checked, by naming the command and the result. Don't call anything "fully tested" or "robust".
- Cut words that only add importance or polish, such as "crucial", "seamless" or "powerful".
- State the point directly instead of first knocking down one nobody made ("it isn't X, it's Y").
- Don't put a bold label in front of an ordinary sentence.
- Name a source or drop the claim.
- Use British spelling.

# Standards for every change

Run `npm test`, which builds first, and `npm run typecheck` before each commit.

## Backwards compatibility

This is a published npm package, so this rule matters most here. The package ships `index.js` and `index.d.ts`. The component's props, the `useScrollObserver` hook and their types keep their names, defaults and behaviour. React `^16.8.6` to 19 stays supported, and CI tests each major version. A breaking change needs the owner to ask for it and a new major version.

## Performance

The package has no runtime dependencies and is marked free of side effects. Add none. Report the size of the built file before and after with `npm run build && wc -c index.js`.

## Security

`npm audit --audit-level=high` must pass, as in CI, and installs use `--ignore-scripts`. Leave `publish.yml` alone unless the owner names it.

## Accessibility

The component renders one plain `div` and passes `className` and `style` through. Add no role, tab stop or ARIA attribute to it. What it wraps belongs to the app that uses it.
