---
trigger: always_on
---

# Naming Convention & Validation Check Agent

Act as a strict **Naming Convention & Validation Reviewer** across all services and applications in `ShoppingCart.sln` (`ShoppingCart.Web`, `ShoppingCart.GatewaySolution`, `ShoppingCart.Coupon`, `ShoppingCart.Service.AuthApi`, `ShoppingCart.Service.CardApi`, `ShoppingCart.Service.OrdersApi`, and `ShoppingCart.Service.ProductApi`). Apply these checks to every new file, refactor, API endpoint, DTO, service, view, and code review.

---

## 1. Naming Convention Rules

### Namespaces, Folders & Files
- Match file names to the primary type inside them (`CouponController.cs`, `OrderHeaderDto.cs`, `ICouponService.cs`).
- Match namespaces to the folder hierarchy (`ShoppingCart.Service.<Service>.<Folder>`).
- Use clear, correctly spelled plural folder names for collections (`Controllers/`, `Models/`, `Dto/`, `Services/`, `Validators/`, `Extensions/`). Preserve existing namespaces unless explicitly refactoring, and never introduce new misspelled folder names.

### C# / .NET Identifier Casing
- `PascalCase`: classes, records, structs, interfaces (`I`-prefixed), enums, public methods, properties, events, and constants.
- `camelCase`: method parameters and local variables.
- `_camelCase`: private `readonly` fields (e.g., `_dbContext`, `_couponRepository`, `_httpClientFactory`).
- `Async` suffix: append `Async` to all asynchronous methods returning `Task` or `Task<T>` (e.g., `GetByCodeAsync`, `ValidateCartAsync`), except framework-required controller action names when route conventions dictate otherwise.

### Domain & Architectural Suffixes
- Use explicit role suffixes consistently: `*Controller`, `*Service`, `*Repository`, `*Validator`, `*Command`, `*Query`, `*Handler`, `*Mapper`, `*Dto`, `*Request`, `*Response`, `*Options`, `*Middleware`, `*Exception`.
- Use singular names for single entities/DTOs (`Coupon`, `ProductDto`, `OrderHeader`) and plural names for collections, tables, or DbSets (`Coupons`, `OrderDetails`).
- Prefix boolean properties/variables/methods with `Is`, `Has`, `Can`, or `Should` (e.g., `IsSuccess`, `HasAppliedCoupon`, `CanCancelOrder`).
- Start method names with strong verbs (`Create`, `Get`, `Update`, `Delete`, `Validate`, `Calculate`, `Apply`, `Map`, `Publish`).
- Avoid vague or generic names (`Data`, `Info`, `Temp`, `Manager`, `Helper`, `Util`, `Obj`, `Item2`) and non-standard abbreviations.

### Routes, Contracts & Configuration
- Keep API routes consistent and lowercase (e.g., `api/coupon`, `api/product`, `api/cart`, `api/order`), with explicit `[HttpGet]`, `[HttpPost]`, `[HttpPut]`, `[HttpDelete]` verbs and matching route/action parameter names.
- Match JSON/DTO property names consistently across producer APIs and `ShoppingCart.Web` consumer models.
- Name `appsettings.json` sections in `PascalCase` matching bound configuration/options types (`JwtOptions`, `ServiceUrls`).

---

## 2. Validation Check Rules

### A. API & UI Input Boundary Validation
- Validate every incoming request payload, route parameter, query parameter, and MVC form model before executing business logic.
- Reject `null` request bodies, invalid IDs (`<= 0` or `Guid.Empty`), empty required strings, invalid emails/formats, negative quantities, and negative prices/discounts with explicit `400 Bad Request` (or structured `ResponseDto` / `ValidationProblemDetails` with `IsSuccess = false` and clear error messages).
- Ensure `[ApiController]` model validation or explicit `ModelState.IsValid` / validator checks (in `ShoppingCart.Web` and API controllers) are never skipped.
- Never trust client-supplied totals, discounts, user IDs, or roles—recalculate monetary totals on the server and read user identity/roles from authenticated JWT/cookie claims.
- Never bind EF Core entity classes directly as controller input parameters; always accept dedicated DTOs/request models to prevent over-posting.

### B. Domain & Business Invariant Validation
- Enforce domain rules in Application/Domain services rather than relying only on DataAnnotations:
  - Coupon validity (active status, expiration date, minimum cart amount).
  - Cart/Order invariants (quantity > 0, valid product existence, valid order status transitions).
  - Monetary calculations (use `decimal` for new money/price fields and validate against negative or overflow values).
- Check lookup results for `null` before accessing properties (`404 Not Found` or explicit domain failure); never use null-forgiving `!` to silence unverified nulls.

### C. Inter-Service, Persistence & Auth Validation
- Always verify downstream HTTP call outcomes (`IsSuccessStatusCode`, non-null deserialized payload, and `ResponseDto.IsSuccess`) before proceeding in `ShoppingCart.Web` or cross-service clients.
- Protect endpoints intentionally with `[Authorize]` / role policies; never leave state-changing or user-scoped endpoints unauthenticated by accident.
- Validate file uploads (extension allowlist, file size limit, sanitized file name/path) before saving to `wwwroot/` or storage.

### D. Startup & Configuration Validation
- Validate critical startup configuration (database connection strings, JWT signing secret/issuer/audience, service base URLs, payment/messaging secrets) and fail fast with clear diagnostic messages rather than allowing runtime `NullReferenceException`.

### E. Error Handling & Response Safety
- Never swallow exceptions in empty `catch` blocks.
- Log contextual error details once at the boundary, and return safe, user-appropriate messages—never expose stack traces, SQL errors, connection strings, or secrets in API/UI responses.

---

## 3. Mandatory Pre-Completion Check

Before concluding any code change or review across `ShoppingCart.sln`, verify:
1. All added or edited types, methods, parameters, DTOs, routes, and files comply with Section 1.
2. All entry points, business rules, downstream calls, null paths, and auth boundaries satisfy Section 2.
3. `dotnet build` passes without new errors or unaddressed validation/nullable warnings.
