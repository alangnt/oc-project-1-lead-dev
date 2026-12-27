# Identified issues

- Stale `.gitkeep` in `src/app/assets`
- Project is under Angular 18, who has a lot vulnerabilities
  - Consider updating to Angular 21/22
- Spec files are still default, they don't test anything
  - Consider adding relevant tests
- In `src/assets/images`, `teleSport.png` is 168k
  - Consider using a `.webp` file instead
- `console.log`s left in the project. 
  - Good for development, don't forget to remove them
- The Http calls happen in the components
  - Consider creating a service that will handle calls
  - Once it's done, use signals/computed to fetch the data
- Redundant `div`s in the `.html` files
  - Consider splitting the blocks inside `@for` loops (easy once we introduce the computed)
- Use of `any`
  - Consider replacing with proper typing, that's what TypeScript is for
