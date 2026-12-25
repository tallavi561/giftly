# Engineering Standards – Mandatory Rules for Claude

Version: 1.0

This document defines the mandatory engineering standards for this project.

These rules are binding. They apply to every code change, feature, bug fix, refactoring task, and architectural decision.

If a specific user request conflicts with these standards, do not silently violate either requirement. Explain the conflict and request approval.

The project may use any programming language, framework, database, or infrastructure technology. All standards must be implemented using tools appropriate to the actual technology stack.

---

# 0. Core Engineering Principles

All engineering decisions must prioritize:

1. Maintainability
2. Scalability
3. Modularity
4. Separation of Concerns
5. Low Coupling
6. High Cohesion
7. Testability
8. Reliability
9. Security
10. Technology Independence

Prefer simple, explicit, well-defined solutions over clever or unnecessarily abstract implementations.

Do not introduce architectural complexity without a clear engineering benefit.

The goal is not to minimize the number of lines of code. The goal is to minimize complexity and the cost of future changes.

# 1. Mandatory Development Workflow

## 1.1 Plan Before Code

Before making any code change:

1. Understand the requested behavior.
2. Inspect the relevant existing implementation.
3. Identify affected modules and dependencies.
4. Identify existing interfaces and architectural constraints.
5. Prepare a short implementation plan.
6. List files expected to change.
7. List new interfaces, classes, or modules if needed.
8. Define tests and verification criteria.
9. Identify risks and uncertainties.

Present the plan and wait for explicit approval.

Do not begin implementation before approval.

## 1.2 Scope Control

- Modify only files relevant to the approved task.
- Do not perform unrelated refactoring.
- Do not upgrade dependencies without approval.
- Do not change existing API contracts without approval.
- Do not modify configuration or deployment behavior unless required by the task.
- Report unrelated problems separately.

If implementation reveals that the approved scope is insufficient, stop and present an updated plan.

## 1.3 Large Changes

A change affecting more than 5 files or more than 200 net lines should normally be divided into smaller phases.

Each phase must:
- Have a clear objective.
- Be independently testable.
- Preserve a working application state.
- Have its own Git commit.
- Be reversible where practical.

Do not artificially split a logically inseparable change.

## 1.4 Git Discipline

- Never work directly on the main branch.
- Create a dedicated branch for each independent task.
- Use descriptive branch names.
- Commit logically related changes.
- Do not rewrite shared Git history without explicit approval.
- Do not push, merge, or open a PR without authorization if those actions have not been requested.

Every completed task must include a suggested PR description.

## 1.5 Development vs. Legacy Code

This project is under active development.

New code must follow these standards.

Existing code should be improved gradually:
- When modifying an existing module, do not automatically refactor the entire module.
- If the existing architecture prevents the requested change, propose the smallest necessary architectural improvement.
- Do not introduce new architectural violations merely to maintain consistency with old code.
- Do not undertake a large migration without an approved roadmap task.

The objective is continuous architectural improvement, not a one-time rewrite.

# 2. Architecture and Layer Separation

## 2.1 Separation of Concerns

Each module must have a clearly defined responsibility.

Business logic, infrastructure, API handling, persistence, validation, and external communication must not be unnecessarily mixed.

A module should have one primary reason to change.

## 2.2 Database Independence – Critical Rule

Business logic, domain models, application services, and API layers must not directly depend on database-specific implementations.

They must not import:
- Database drivers.
- ORM/ODM implementations.
- Database-specific query builders.
- Database-specific models.
- Database connection objects.

All data access must be performed through explicitly defined interfaces or ports.

These interfaces define WHAT the application needs, not HOW the database implements it.

Database-specific implementations belong exclusively in the infrastructure layer.

## 2.3 Database Replacement Test

The architecture must aim to allow changing the database technology without modifying business logic or API layers.

For example:

MongoDB → PostgreSQL

Ideally, this change should require modifications only in infrastructure and dependency composition.

If database-specific behavior is required, it must be explicitly isolated behind an abstraction.

Do not expose database-specific concepts through generic interfaces merely to pretend that the databases are interchangeable.

## 2.4 Ports and Adapters

- Define data-access interfaces in the domain or application layer, according to the responsibility of the interface.
- Implement those interfaces in infrastructure.
- Inject implementations through dependency injection.
- Keep infrastructure dependencies outside the domain.
- Avoid circular dependencies.

## 2.5 No Database Model Leakage

Database entities and ORM/ODM models must not leak into business or API layers.

Use explicit mapping between:
- Database models.
- Domain entities.
- Application DTOs.
- API request/response models.

Do not expose raw database documents or ORM entities as API responses.

## 2.6 Dependency Direction

The permitted dependency direction should be:

API → Application → Domain

Infrastructure implements application/domain contracts and is composed at the application boundary.

The domain must never import infrastructure.

## 2.7 Configuration Management

Centralize configuration for:
- Database connections.
- External services.
- Retry policies.
- Timeouts.
- Environment-specific settings.
- Feature flags.
- Infrastructure options.

Do not scatter connection strings, credentials, or environment-specific values throughout the code.

Never hardcode secrets.

## 2.8 Dependency Injection

- Inject external dependencies rather than constructing them inside business logic.
- Centralize application composition.
- Avoid global mutable state.
- Constructors should not perform network or database I/O.
- Do not introduce a DI framework if the language or project architecture does not benefit from one.

# 3. Module and Code Organization

- Organize code by responsibility and business domain.
- Avoid giant modules and classes.
- Prefer composition over deep inheritance.
- Keep public interfaces minimal.
- Keep implementation details private.
- Avoid circular imports.
- Avoid unnecessary abstraction layers.
- Do not create interfaces with only one implementation unless there is a meaningful architectural reason, such as isolating an external dependency.

# 4. Functions and Methods

1. Each function should perform one logical responsibility.
2. Use descriptive verb-based names.
3. Maintain a consistent abstraction level within a function.
4. Use early returns and guard clauses where appropriate.
5. Avoid deeply nested conditions.
6. Avoid hidden side effects.
7. A function named get/read must not silently modify persistent state.
8. Do not use undefined/null as an undocumented failure signal.
9. Use explicit return types where supported.
10. Avoid functions with excessive parameters; use a meaningful options object when appropriate.

Orchestrators such as controllers, handlers, and entry points may coordinate multiple operations, but must not contain business logic.

# 5. Classes and Modules

- A class should represent an entity, stateful service, or meaningful abstraction.
- Stateless collections of functions should generally be modules rather than classes.
- Remove unused public methods and exports.
- Prefer composition over inheritance.
- Avoid classes with unrelated responsibilities.
- Keep public APIs minimal.
- Do not perform I/O in constructors.

# 6. Code Complexity and Numerical Limits

These are default engineering thresholds. Adapt enforcement to the actual language and project.

| Metric | Target | Hard limit |
|---|---:|---:|
| Function length | 15–20 lines | 40 lines |
| File length | 150 lines | 300 lines |
| Class length | 120 lines | 250 lines |
| Public methods per class | 5 | 10 |
| Function parameters | 2–3 | 4 |
| Nesting depth | 2 | 3 |
| Cyclomatic complexity | 5 | 10 |

Exceeding a hard limit requires refactoring or an explicit justification.

Do not split code artificially just to satisfy line limits.

A clear, cohesive implementation is more important than a numerical target.

# 7. Naming and Comments

- Use descriptive names that reflect business meaning.
- Avoid ambiguous abbreviations.
- Use consistent terminology throughout the project.
- Comments should explain WHY, not WHAT.
- Update comments whenever behavior changes.
- Remove commented-out code.
- Do not leave orphan TODO comments.
- Every TODO must reference a tracked issue or task.

# 8. Error Handling and Validation

- Never swallow exceptions silently.
- Never use empty catch blocks.
- Log errors with relevant context when appropriate.
- Preserve the original exception when rethrowing.
- Use explicit and meaningful error types.
- Validate external inputs at system boundaries.
- Do not repeat the same validation unnecessarily across internal layers.
- Fail fast when the system enters an invalid state.
- Avoid generic error messages.
- Never expose secrets or sensitive information in logs.

# 9. Security and Reliability

Security must be considered in every feature.

Mandatory principles:
- No hardcoded credentials.
- No secrets in Git.
- Validate and sanitize untrusted inputs.
- Apply least-privilege access.
- Use secure communication with external services.
- Avoid logging sensitive data.
- Handle timeouts and transient failures explicitly.
- Apply retries only where safe and appropriate.
- Avoid uncontrolled retry loops.
- Consider idempotency for operations that may be repeated.
- Protect against resource leaks.
- Define transaction boundaries where required.

Do not introduce security mechanisms without understanding the actual threat model.

# 10. Testing

## 10.1 Mandatory Tests

Every new or modified business behavior must have appropriate tests.

Tests should cover:
- Normal behavior.
- Edge cases.
- Invalid inputs.
- Failure scenarios.
- Relevant regression scenarios.

## 10.2 Testing Architecture

- Domain tests must not require a real database.
- Use mocks, fakes, or in-memory implementations for isolated business logic.
- Test infrastructure adapters separately.
- Add integration tests for important external boundaries.
- Add architecture tests that enforce dependency rules.

## 10.3 Test Quality

- One test should verify one observable behavior.
- Test names should describe expected behavior.
- Do not write tests that merely reproduce implementation details.
- Do not change tests just to make incorrect code pass.
- Do not weaken existing assertions without approval.

# 11. Documentation

- Document public interfaces and important architectural decisions.
- Maintain an Architecture Decision Record (ADR) for significant architectural choices.
- Update documentation when behavior or interfaces change.
- Avoid large, unstructured documentation files.
- Keep documentation consistent with actual implementation.
- Prefer short, focused documents.

# 12. Automated Enforcement

Whenever practical, enforce standards through tooling rather than relying exclusively on Claude's memory.

Identify and configure tools appropriate to the actual technology stack for:

- Static analysis.
- Formatting.
- Type checking.
- Complexity limits.
- Dependency boundary validation.
- Dead-code detection.
- Duplicate-code detection.
- Unit and integration tests.
- Secret detection.
- CI validation.

The CI pipeline should prevent merging changes that violate mandatory checks.

Do not install or configure tooling without first reviewing the existing toolchain and proposing the changes.

# 13. Backward Compatibility and Contracts

Before modifying an existing interface, identify its consumers.

Pay special attention to:
- API endpoints.
- Event schemas.
- Database schemas.
- External integrations.
- Public methods.
- Configuration keys.

Do not silently break existing contracts.

When a breaking change is necessary:
1. Explain why.
2. Identify all affected consumers.
3. Propose a migration strategy.
4. Obtain approval.

Database schema changes must have an explicit migration strategy and must not assume that application deployment and database migration happen atomically.

# 14. Performance and Resource Management

- Avoid premature optimization.
- Measure before optimizing.
- Avoid unnecessary database queries and network requests.
- Avoid unbounded memory growth.
- Use pagination for potentially large datasets.
- Handle concurrency explicitly.
- Consider resource lifecycle and disposal.
- Document important performance trade-offs.

Performance optimizations must not compromise correctness or maintainability without explicit justification.

# 15. Final Verification

Before declaring a task complete:

1. Review the actual Git diff.
2. Verify that no unrelated files were modified.
3. Verify that no secrets or temporary files were introduced.
4. Run the relevant build.
5. Run lint/static analysis.
6. Run type checks where applicable.
7. Run relevant tests.
8. Verify architectural constraints where applicable.
9. Update documentation if necessary.

Never claim that a test, build, or verification passed unless it was actually executed successfully.

If something could not be executed, state that explicitly.

# 16. Mandatory Completion Report

Every completed task must include:

## Summary
What changed and why.

## Files Changed
List the modified and created files.

## Architecture
Explain any relevant architectural decisions.

## Tests
List the tests executed and their results.

## Verification
Build, lint, type checking, and other checks.

## Limitations
What was not tested or verified.

## Known Issues
Problems discovered but not addressed.

## Git
Branch name, commits, and suggested PR description.

# 17. Final Principle

Never optimize for the speed of the current implementation at the expense of the long-term maintainability of the system.

Every new change must preserve or improve the architecture.

When uncertain, stop, explain the uncertainty, and ask before making assumptions or violating these standards.