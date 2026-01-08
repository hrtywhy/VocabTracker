# Lint Fixes Summary

The following files were updated to resolve linting errors, remove unused code, and improve type safety:

## 1. `src/app/dashboard/vocab/add/page.tsx`
- **Fixes**: 
  - Standardized error handling in `catch` blocks (replaced `any` with `unknown` + `instanceof Error` check).
  - Added proper type assertions for `partOfSpeech` and `level` fields instead of using `any`.

## 2. `src/app/dashboard/practice/page.tsx`
- **Fixes**:
  - Defined `QuizData` interface to replace `any` type for `quizData` state.
  - Added null checks for `quizData` in event handlers (`handleQuizOption`, `handleFillSubmit`, `handleTF`) to prevent runtime errors and satisfy TypeScript.
  - Replaced `let` with `const` for `pool` variable.
  - Escaped single and double quotes to comply with JSX standards.

## 3. `src/components/vocab-data-table.tsx`
- **Fixes**:
  - Removed unused `Avatar` related imports.
  - Escaped double quotes in JSX entries.
  - Fixed `any` type usage in `onValueChange` handlers by properly typing the callback arguments as specific string unions.

## 4. `src/components/gamification/match-game/DraggableItem.tsx`
- **Fixes**:
  - Corrected logic for `onPlayAudio` call using optional chaining `?.()` instead of `&&` expression which caused a lint error.

## 5. `src/app/dashboard/gamification/matching/page.tsx`
- **Fixes**:
  - Removed unused variable `usedAPI`.
  - Wrapped `playTick` and `playAlarm` functions in `useCallback` and added `audioEnabled` to their dependency arrays to fix `react-hooks/exhaustive-deps`.
  - Added `playTick` and `playAlarm` to the `useEffect` dependency array.
  - Fixed `any` type usage in API response mapping by defining an inline type.
  - Escaped special characters in JSX.
  - Fixed a syntax error (extra closing brace) that was introduced during refactoring.

## 6. `src/components/login-form.tsx`
- **Fixes**:
  - Improved error type handling in `catch` blocks (replaced `any` with `unknown` and cast to `Error`).

## 7. `src/app/api/generate/route.ts` & `src/app/api/generate-daily/route.ts`
- **Fixes**:
  - Replaced `any` in catch blocks with proper error handling logic.

These changes ensure the codebase is cleaner, safer, and follows React and TypeScript best practices.
