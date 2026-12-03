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

## Commits

Commit subjects follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), as `type(scope): Subject`, so the changelog can be built from the history. The types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and `revert`, and the scope is optional. The subject starts with a capital letter, says what the commit does ("Add", not "Added") and has no full stop. Pull request titles use the same format.

Use `feat` or `fix` for anything an app using the package would notice, such as `fix(hook): Disconnect the observer on unmount`. A breaking change has `!` before the colon and a `BREAKING CHANGE:` footer that says what breaks. The backwards compatibility rule below still decides whether it may be made.

When a commit holds a choice a reader would question, add a trailer that says who made it. `Human-Decision:` is a choice the owner made, and ends with where the owner said it: the issue, a review comment or the session. `Agent-Decision:` is a choice nobody had made, so the agent made it; say what was chosen and what was turned down. Most commits need neither. Never write `Human-Decision` for something the owner did not say.

## Backwards compatibility

This is a published npm package, so this rule matters most here. The package ships `index.js` and `index.d.ts`. The component's props, the `useScrollObserver` hook and their types keep their names, defaults and behaviour. React `^16.8.6` to 19 stays supported, and CI tests each major version. A breaking change needs the owner to ask for it and a new major version.

## Performance

The package has no runtime dependencies and is marked free of side effects. Add none. Report the size of the built file before and after with `npm run build && wc -c index.js`.

## Security

`npm audit --audit-level=high` must pass, as in CI, and installs use `--ignore-scripts`. Leave `publish.yml` alone unless the owner names it.

## Accessibility

The component renders one plain `div` and passes `className` and `style` through. Add no role, tab stop or ARIA attribute to it. What it wraps belongs to the app that uses it.
