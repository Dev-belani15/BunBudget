# Contributing to BunBudget

## Local development

Use Node.js 24, run `npm ci`, and use `npm run sync` to prepare native Capacitor projects.

Read the project [README](README.md) for platform-specific instructions and current limitations.

## Validate a change

`npm test`

Check date transitions, budget planning and persistence; test Android or iOS separately on the relevant toolchain.

Run the relevant checks before submitting a change. Do not claim an untested platform, deployment or integration is verified.

## Change guidelines

- Keep changes focused and explain the user-facing behavior.
- Preserve existing functionality, accessibility and supported platforms.
- Include relevant tests or manual verification steps.
- Update the README when setup, interfaces, or configuration changes.
- Submit small, descriptive commits. Review the diff for unrelated generated files and confidential information.

## Privacy and security

Use fictional expense data. Do not commit saved budgets, account information, signing keys, local storage exports or debug credentials.

Use synthetic test fixtures and never test against a production account or data store without explicit authorization. See [SECURITY.md](SECURITY.md) for how to report security issues.

## Licensing

Review any license and asset credits included with the repository before contributing or redistributing work. If a license has not been supplied, seek the maintainer's permission instead of assuming an open-source license.
