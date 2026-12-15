# Development and releases

Use Node.js 24 and npm. Run `npm ci` and `npm run playground` for the local gallery. The playground uses the source entry point.

Each variant has a module in `src/scenes`. Mesh and material helpers live in `src/graphics.js`. The controller handles pointer capture, interruption, keyboard activation, motion preferences and the shared renderer. Keep scene IDs in `src/types.ts` and `src/controller.js` in sync.

## Checks

`npm test` builds the package and exercises its public API in Node and jsdom. `npm run typecheck` checks the TypeScript API and Vue bindings. `npm pack --dry-run` lists the files that ship.

For a visual check, try a short drag, reverse direction, then release near the end. Verify the last scissor snip, the penguin boarding, the padel rebound and the tree lighting. Reset, then repeat with reduced motion.

## Release

1. Update `CHANGELOG.md`. Run `npm version patch --no-git-tag-version` or choose the appropriate version.
2. Run `npm run typecheck` and `npm test`. Commit the changelog and both package files.
3. Push `main` and check CI. Create and push the matching tag.

```sh
tag="v$(node -p "require('./package.json').version")"
git tag "$tag"
git push origin "$tag"
```

The release workflow verifies the version, runs the checks, publishes new versions with provenance via npm trusted publishing, and creates a GitHub release. The initial version was bootstrapped with an interactive npm login. The configured publisher is `miguel-arrf/vue-3d-swipes` with the workflow filename `release.yml`. No npm token belongs in the repository.
