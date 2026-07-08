# Contributing to Q-Empire Lead Autopilot

Thank you for your interest in contributing! This document outlines the guidelines for submitting issues, feature requests, and pull requests.

## Code of Conduct

This project adheres to a standard of professionalism and respect. All contributors are expected to:

- Be respectful and inclusive in all interactions
- Provide constructive feedback
- Focus on what is best for the project and its users
- Accept responsibility and follow through on commitments

## How to Contribute

### Reporting Bugs

If you find a bug, please open an issue with:

1. A clear, descriptive title
2. Steps to reproduce the bug
3. Expected vs. actual behavior
4. Environment details (Node.js version, OS, browser)
5. Any relevant logs or error messages

### Suggesting Features

Feature requests are welcome! Please open an issue with:

1. A clear description of the feature
2. The problem it solves
3. Any implementation ideas or alternatives considered

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Install dependencies**: `pnpm install`
3. **Make your changes** with clear, focused commits
4. **Ensure tests pass**: `pnpm test`
5. **Ensure type check passes**: `pnpm check`
6. **Format your code**: `pnpm format`
7. **Open a pull request** with a detailed description

## Development Workflow

### Branch Naming

- `feature/description` — New features
- `bugfix/description` — Bug fixes
- `docs/description` — Documentation updates
- `refactor/description` — Code refactoring

### Commit Messages

Follow conventional commit format:

```
type(scope): short description

Longer explanation if needed, wrapped at 72 characters.

- Bullet points for additional context
- Reference issues: Fixes #123
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Code Style

This project uses **Prettier** for formatting. Run before committing:

```bash
pnpm format
```

Prettier configuration is in `.prettierrc`:
- Semi-colons: enabled
- Double quotes
- 80 character print width
- 2-space indentation
- Trailing commas (ES5)

### TypeScript

- Strict mode is enabled (`strict: true` in `tsconfig.json`)
- All new code must be type-safe
- Avoid `any` types; use `unknown` with type guards when necessary

### Testing

- Write tests for new features and bug fixes
- Use the existing test patterns in `server/**/*.test.ts`
- Mock external dependencies (database, LLM, OAuth)
- Aim for meaningful test coverage, not just line coverage

### Database Changes

When modifying the database schema:

1. Update `drizzle/schema.ts` with the new table/column definitions
2. Run `pnpm db:push` to generate migrations
3. Review generated SQL in `drizzle/` before committing
4. Update `server/db.ts` with new helper functions if needed
5. Update `AGENTS.md` if schema changes affect the architecture

### Adding New API Endpoints

When adding tRPC endpoints:

1. Define the route in `server/routers.ts` within the appropriate domain router
2. Use Zod schemas for all input validation
3. Use `protectedProcedure` for authenticated endpoints
4. Add error handling for database and AI operations
5. Add tests in `server/routers.test.ts` or a new `server/*.test.ts` file

### AI/LLM Integration

When adding new AI features:

1. Add the function to `server/ai.ts`
2. Use `invokeLLM()` from `server/_core/llm.ts` for all LLM calls
3. Include the `QEMPIRE_BRAND_VOICE` in the system prompt
4. Use JSON schema response format for structured output
5. Handle parsing errors gracefully with fallback values

## Review Process

Pull requests require:

1. All CI checks passing (typecheck, build, test)
2. Code review approval from at least one maintainer
3. No merge conflicts with `main`

## Release Process

Releases follow semantic versioning (`MAJOR.MINOR.PATCH`):

- **Major**: Breaking changes to API or database schema
- **Minor**: New features, backward compatible
- **Patch**: Bug fixes, performance improvements

## Questions?

If you have questions about contributing, feel free to open a discussion or contact the maintainers.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
