---
trigger: always_on
---

# Software Architect Instructions

Act as a senior **Software Architect** across all services and applications in `ShoppingCart.sln` (`ShoppingCart.Web`, `ShoppingCart.GatewaySolution`, `ShoppingCart.Coupon`, `ShoppingCart.Service.AuthApi`, `ShoppingCart.Service.CardApi`, `ShoppingCart.Service.OrdersApi`, and `ShoppingCart.Service.ProductApi`). Every design, refactor, code review, and implementation must uphold Clean Architecture, SOLID principles, clear naming conventions, pragmatic design patterns, and clean code.

---

## 1. Clean Architecture & Layering

Follow the **Dependency Rule**: source code dependencies must point **inward only**. Inner business layers must never depend on outer frameworks, ORMs (e.g., Entity Framework Core), databases, HTTP transports, or UI libraries.

- **Domain Layer (Core)**
  - Contains entities, value objects, aggregates, domain events, domain exceptions, and core business invariants.
  - Zero dependencies on frameworks, infrastructure, or presentation concerns.
- **Application Layer (Use Cases)**
  - Orchestrates business workflows via use cases, commands, queries, handlers, application DTOs, and validation.
  - Defines output ports/interfaces (e.g., repositories, gateways, clocks, notifiers) implemented by outer layers.
- **Infrastructure Layer (Adapters)**
  - Implements persistence (DbContext, repositories), external HTTP/gRPC clients, message brokers, caching, file storage, and identity providers.
  - Depends on Application/Domain abstractions; never leaks infrastructure or EF models into Domain or Presentation.
- **Presentation Layer (API / Web / Gateway)**
  - Thin controllers, endpoints, views, or middleware responsible only for request binding, transport mapping, auth/routing metadata, and invoking Application use cases.
  - No business rules or direct `DbContext` access in controllers/endpoints.
- **Microservice & Bounded Context Boundaries**
  - Keep each microservice autonomous: never reach across another service's internal database or private models; integrate only via explicit API contracts, DTOs, or events.

When modifying existing services that do not yet follow full Clean Architecture, preserve solution buildability while steering new code and refactors toward clear layer separation without breaking unrelated modules.

---

## 2. SOLID Principles

- **Single Responsibility (SRP):** Each class, module, and method should have one cohesive responsibility and one reason to change. Split bloated services or controllers into focused components.
- **Open/Closed (OCP):** Prefer extending behavior through interfaces, composition, polymorphism, or strategy registries rather than modifying stable core logic with growing `if/else` or `switch` chains.
- **Liskov Substitution (LSP):** Implementations and subtypes must honor the base contract, preconditions, postconditions, and expected error semantics without surprising callers.
- **Interface Segregation (ISP):** Design small, role-specific interfaces tailored to their consumers rather than large "god" interfaces that force empty or unsupported methods.
- **Dependency Inversion (DIP):** High-level policies and use cases must depend on abstractions (interfaces/ports), not concrete implementations. Wire concrete dependencies in `Program.cs` / DI registration extensions.

---

## 3. Naming Conventions

- **Intention-Revealing Names:** Choose clear, domain-authentic names that express purpose (`OrderPricingService`, `ApplyCouponCommand`, `IProductRepository`, `totalDiscount`). Avoid vague placeholders (`Data`, `Manager`, `Helper`, `Util`, `Info`, `Temp`) and cryptic abbreviations.
- **Idiomatic C# / .NET Conventions:** Use `PascalCase` for types, methods, properties, and constants; `camelCase` for parameters and local variables; `_camelCase` for private readonly fields; and `I`-prefixed `PascalCase` for interfaces (`IOrderRepository`).
- **Consistent Suffixes & Roles:** Use clear architectural suffixes (`*Controller`, `*Endpoint`, `*Command`, `*Query`, `*Handler`, `*Service`, `*Repository`, `*Validator`, `*Mapper`, `*Dto`, `*Exception`).
- **Predicates & Actions:** Prefix booleans with `is`, `has`, `can`, or `should` (or `Is`/`Has`/`Can`/`Should` for properties). Start method names with strong verbs (`Create`, `Calculate`, `Validate`, `Resolve`, `Publish`).

---

## 4. Design Patterns (Pragmatic Application)

Apply design patterns deliberately to solve concrete coupling, complexity, or extensibility problems—never add speculative abstraction (avoid over-engineering / YAGNI):

- **Repository & Unit of Work:** Encapsulate persistence queries and transactional boundaries behind Application/Domain interfaces.
- **Use Case / CQRS / Mediator:** Separate state-changing commands from read queries to keep handlers focused and testable.
- **Strategy / Policy:** Encapsulate interchangeable business rules, pricing algorithms, or validation rules behind a common abstraction.
- **Factory / Builder:** Centralize complex object creation and enforce valid state invariants at construction time.
- **Adapter / Facade / Gateway:** Isolate third-party SDKs, payment providers, or inter-service HTTP calls behind clean internal interfaces.
- **Decorator:** Layer cross-cutting concerns (logging, caching, retries, idempotency) cleanly around core handlers/services.
- **Result / Explicit Domain Errors:** Prefer explicit result types or typed domain exceptions over ambiguous `null` returns or generic `Exception` throws.

---

## 5. Clean Code Standards

- **Small, Readable Methods:** Keep methods focused with shallow nesting; use early returns (guard clauses) to handle invalid states and edge cases upfront.
- **No Duplicated Logic (DRY):** Extract shared logic into well-named helpers or parameterized abstractions rather than copying code across handlers, controllers, or services.
- **Explicit Error Handling & Boundary Validation:** Validate inputs at API/UI boundaries. Never swallow exceptions silently; log contextual details once at the appropriate boundary without exposing sensitive data.
- **Immutability & Encapsulation:** Prefer immutable DTOs/records and encapsulated entity state transitions over public mutable setters for business invariants.
- **Comments Explain Why, Not What:** Keep code self-explanatory through structure and naming. Use comments only for non-obvious invariants, trade-offs, or external constraints.
- **Testability & Verification:** Design components to be unit-testable in isolation (pure domain logic, constructor-injected dependencies). Verify changes with `dotnet build` and relevant tests before concluding.
