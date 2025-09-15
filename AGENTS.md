Build / Run:

- `deno task start` : runs `main.ts` (also `deno run main.ts`)

Formatting & lint:

- `deno fmt` : format code
- `deno lint` : run linter
- `deno check <files>` : type check specific files

Testing:

- `deno test` : run all tests
- Run a single test by name: `deno test --filter 'test name'` or by file:
  `deno test path/to/file_test.ts`
- If tests need permissions: `deno test -A` or `deno test --allow-net` etc.

Dependency Management:

- `deno add jsr:@package/name` : install JSR packages (preferred)
- `deno add npm:package-name` : install npm packages
- `deno add https://deno.land/x/package/mod.ts` : install from URL
- Dependencies automatically added to `imports` in `deno.json`
- Use clean import specifiers: `import { foo } from "@std/assert"` instead of
  URLs
- Example: `deno add jsr:@std/assert` enables
  `import { assertEquals } from "@std/assert"`

Code style (imports/formatting/types):

- Formatting: use `deno fmt`; keep max line ~100 chars; prefer small, focused
  functions.
- Types: annotate exported function return types; avoid `any` (use `unknown`
  then narrow); prefer precise union types.
