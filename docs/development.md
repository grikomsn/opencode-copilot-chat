# Development

```sh
npm ci
npm run check
npm run package
```

The extension host is the right place to test authenticated inference. Unit tests use injected fetchers and fake Secret Storage; they never contact OpenCode with real credentials.

## Shared kit

`src/kit/` is the
[copilot-chat-kit](https://github.com/copilot-chat-userland/kit) git submodule
shared by every Copilot Chat provider extension, so a fresh clone needs
`git clone --recurse-submodules` or `git submodule update --init`.
[Developing an extension](https://github.com/copilot-chat-userland/kit/blob/main/docs/extension-development.md#shared-kit)
covers bumping the kit and what belongs there instead of in this repository.

## Releases

User-visible changes include a Changeset:

```bash
npm run changeset
```

Merging the version pull request publishes `grikomsn.opencode-bridge-for-copilot-chat` to the Visual Studio Marketplace and attaches the VSIX to a GitHub release. [Release workflow](https://github.com/copilot-chat-userland/kit/blob/main/docs/extension-development.md#release-workflow) covers the shared pipeline and what the package contains.

Release assets use `opencode-bridge-for-copilot-chat-<version>.vsix`.

## Native contract checks

After `npm run compile`, launch VS Code with this repository as the extension development path and `test/native/index.js` as the extension tests path. These checks use real VS Code response constructors with injected synthetic credentials and HTTP responses. They cover parallel calls, credential routing, and failure paths without accessing live accounts. Live chat and account checks remain separate.
