# Prompt: Rate Limiter
# Version: 2 (refined by prompt-refiner agent)
# Original vague prompt: "Write a rate limiter."

[Context]
Next.js 14 API route, serverless Node.js environment (Vercel).
TypeScript. Redis is available via Upstash.

[Task]
Build a production-ready rate limiter middleware for Next.js API routes.

[Requirements]
- Limit each IP to 100 requests per 15-minute sliding window
- Must work across multiple serverless instances (use Redis, not memory)
- Return HTTP 429 with a Retry-After header on limit exceeded
- Handle concurrent requests safely — no race conditions
- TypeScript types for all public interfaces
- Must NOT use in-memory storage (dies on serverless cold starts)
- Must NOT silently swallow Redis errors — fail open with logging
- Must include an assumption + limitation docblock

[Success Criteria]
- Two simultaneous requests at the limit boundary cannot both succeed
- Redis failure does not bring down the API route
- Retry-After header value is accurate to within 1 second
