---
trigger: always_on
---

# Spring Backend Project Rules

## 1. Project Structure
1. Follow the existing project structure first.
2. If there is no clear structure, prefer this default package layout:
   - controller
   - service
   - repository
   - dto
   - domain
   - global
3. Keep responsibilities separated by layer:
   - controller: request/response handling only
   - service: business logic and transaction boundary
   - repository: database access
   - dto: request/response models
   - domain: entity and domain state
   - global: common config, exception handling, utilities
4. Do not place business logic inside controllers.
5. Do not place persistence logic inside controllers or DTOs.

## 2. Naming Convention
6. Follow existing naming conventions first.
7. If no naming convention exists, use these defaults:
   - `{Domain}Controller`
   - `{Domain}Service`
   - `{Domain}Repository`
   - `{Action}{Domain}RequestDto`
   - `{Action}{Domain}ResponseDto`
   - `{Domain}` for entity
8. Use method names that reflect intent:
   - read single: `find...` or `get...`
   - read list: `find...List` or `search...`
   - create: `create...`, `save...`, `add...`
   - update: `update...`, `modify...`
   - delete: `delete...`, `remove...`
   - exists check: `exists...`

## 3. REST API URI Rules
9. Prefer RESTful resource-oriented APIs.
10. Use plural nouns for resource paths.
    - good: `/api/v1/users`
    - bad: `/api/v1/user`
11. Use lowercase only in URI paths.
12. Use hyphens (`-`) instead of underscores (`_`) in URI paths.
13. Do not use verbs in URIs unless the existing project style already requires them.
14. Do not use file extensions such as `.json` or `.xml` in URIs.

## 4. HTTP Method Rules
15. `GET` must be safe and not modify server state.
16. `POST` is used for creation.
17. `PUT` means full replacement.
18. `PATCH` means partial update.
19. `DELETE` means deletion.

## 5. PATCH Rules
20. For `PATCH`, omitted fields mean “do not change”.
21. For `PATCH`, explicitly provided `null` means clear the value only if the domain allows null assignment.
22. Do not treat omitted fields and explicit null as the same thing.

## 6. Response and Status Code Rules
23. Use appropriate status codes consistently:
   - `200 OK` for successful read/update/delete
   - `201 Created` for successful creation
   - `204 No Content` for deletion when no response body is returned
   - `400 Bad Request` for validation failure
   - `401 Unauthorized` for authentication failure
   - `403 Forbidden` for authorization failure
   - `404 Not Found` for missing resource
   - `409 Conflict` for duplicate/conflict situations
   - `500 Internal Server Error` for unexpected server errors
24. For `POST` creation, prefer `201 Created`.
25. Include `Location` header for newly created resource when the project style supports it.
26. For `DELETE`, follow the existing project convention first.
27. If no clear project convention exists, choose one style and keep it consistent:
   - strict REST style: `204 No Content`
   - explicit confirmation style: `200 OK` + message body

## 7. Request / Response DTO Rules
28. Prefer DTOs for controller request and response boundaries.
29. Do not expose entities directly from controllers unless the existing codebase already follows that pattern and the task requires consistency.
30. Keep request DTOs focused on input validation and transport concerns.
31. Keep response DTOs focused on API contract clarity.
32. Do not overload one DTO for many unrelated use cases if separate DTOs improve readability.

## 8. Validation Rules
33. Put validation close to request DTOs when possible.
34. Use `@Valid` at controller boundaries when appropriate.
35. Reuse existing validation style before introducing a new one.
36. Return validation failures using the existing global error response format if present.

## 9. Service Layer Rules
37. Put business logic in the service layer.
38. Clearly separate read operations from write operations.
39. Use transaction boundaries deliberately.
40. Prefer `readOnly = true` for pure read operations if that is already the project convention.
41. Do not mix unrelated responsibilities into one service method.

## 10. Entity Rules
42. Respect the existing entity style first.
43. If entities use domain methods like `change...()` or `update...()`, preserve that style.
44. Avoid adding unrestricted public setters unless the current project already relies on them.
45. Protect entity invariants where possible.
46. Reflect schema constraints carefully:
   - nullable vs non-nullable
   - enum-like allowed values
   - length / format restrictions
   - unique constraints

## 11. Repository Rules
47. Repository layer should be the main access point to persistence.
48. Reuse existing repository and query patterns before adding new ones.
49. If the codebase separates simple CRUD repositories from custom query repositories, follow that structure.
50. Do not place query-building logic inside controllers.
51. Be careful with joins involving nullable or non-FK-enforced relationships.

## 12. Exception Handling Rules
52. Prefer centralized exception handling.
53. Reuse existing custom exceptions and error response models if they already exist.
54. Do not add repetitive controller-level try/catch unless truly necessary.
55. If a global exception handler exists, follow that style first.

## 13. Collection Query Rules
56. For list APIs, use query parameters for filtering, sorting, and pagination.
57. If no project-specific rule exists, use:
   - filtering: `?field=value`
   - sorting: `?sort=-createdAt`
   - pagination: `?page=0&size=20`
58. Keep query parameter naming consistent across endpoints.

## 14. Date and Time Rules
59. Use ISO 8601 format for date/time input and output whenever possible.
60. Example format: `2024-03-15T14:30:00Z`
61. Reuse the project’s Jackson/Spring date-time serialization settings if already configured.

## 15. Logging Rules
62. Do not use `System.out.println`.
63. Use the project logging framework and existing log style.
64. Log meaningful events and failures, but avoid repetitive noise.
65. Do not log sensitive values unless the existing project explicitly masks and permits them.

## 16. Backend + DB Awareness
66. Do not assume DB relationships that are not explicitly defined in code, migration files, or schema documents.
67. If multiple schemas or similarly named tables exist, confirm the bounded context before changing logic.
68. Identify the source of truth before implementing business logic.
69. Avoid DDL or schema migration changes unless explicitly requested.
70. If schema understanding is incomplete, document assumptions before implementing.

## 17. Output Rules for Changes
71. For non-trivial tasks, always summarize:
   - changed files
   - why each file changed
   - assumptions made
   - what was verified
   - what was not verified
72. If requested style and current codebase style conflict, prefer the current codebase style first and note the difference.
73. Prefer consistency and maintainability over clever abstraction.