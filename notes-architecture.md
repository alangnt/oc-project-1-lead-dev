# Architecture Notes

## Identified issues

- Stale `.gitkeep` in `src/assets`
- Project is under Angular 18, who has a lot vulnerabilities
  - Consider updating to Angular 21/22
- Pages spec files are still default, they don't test anything
  - Consider adding relevant tests
- Obsolete `app` spec file
  - Update it
- In `src/assets/images`, `teleSport.png` is 168K and not used across the website
  - Either use it or delete the image
  - Consider using a `.webp` file instead if we use it
- `console.log`s left in the project. 
  - Good for development, don't forget to remove them
- The Http calls happen in the components
  - Consider creating a service that will handle calls
  - Once it's done, use signals/computed to fetch the data
- Redundant data `div`s in the `.html` files, inside the `split` class
  - Consider splitting the blocks inside `@for` loops (easy once we introduce the computed)
  - Blocks of type { title: string; data: number }
- Use of `any`
  - Consider replacing with proper typing, that's what TypeScript is for
- Raw `olympicUrl` in both pages
  - Consider using it only once in a service file along with the Http calls
- Unused errors
  - Consider either displaying the error message to the user, or handle errors
- Charts are never destroyed, so building a second one on the same canvas throws an error
  - Consider calling `chart?.destroy()` before generating another one
  - Destroy the chart in a `ngOnDestroy`, so it destroys it on leaving the page
- Unused import `Router` in `country.component.ts`
- Obsolete `README` file
  - Update it with what the project really has/does
- Obsolete `package.json`
  - Remove unused packages
- Incorrect country unhandled
  - Handle errors, point to `not-found`
- Unused `.heading` class in `src/styles.scss`
  - Either add a heading if relevant, or remove the class
- Redundant definition of `.center` in `not-found`
  - Rename the class in `not-found` and add it to the HTML file
  - Delete the `.center` in `not-found` if not necessary
- Unused `pipe()` across both pages
  - Either use it to format the received data or remove them
- Use of two `subscribe` calls, and the second call depends on the first, but since it's an Http call, it will never catch the new changes except on reload
  - Consider using a `switchMap` on the `route` subscription so it does an Http call every time its value changes
- Unnecessary type conversion on athlete and medal counts in `country.component.ts` - type in JSON is already a number
  - Consider summing the numbers directly
- Use of `{{ pieChart }}` and `{{ lineChart }}` between `canvas` tags
  - Consider removing them so we don't end up with a screen reader reading out "object Object"
- Unable to read charts data from a screen reader and access countries data from the keyboard
  - Consider adding a list of links for each of the Pie chart's countries and their medals count from the homepage, to be able to both read them out and access them easily with the keyboard
- Deprecated `subscribe` signatures (callbacks passed by position)
  - Consider moving to a modern object with named keys: `next:` and `error:`

## Proposed Architecture

Angular projects benefit from a commonly used architecture, prone to a constant scaling over time.

Here's my proposed architecture:

```text
src/app/
  ├── components/  
  ├── pages/  
  ├── services/  
  └── models/
```

1. Components

Would contain all reusable components, like the `split` containers in both `home` and `country` pages.

2. Pages

Would contain all pages. I define a page as a component that is defined in the `app-routing.module.ts` file.

3. Services

Would contain API calls and regroup them into reusable functions.

4. Models

Would contain types used in the project.

### Why not a `modules` folder?

As we migrate to a new version of Angular, we'll be moving away from `NgModules` to Angular's modern standalone setup with root-provided services using `providedIn: 'root'`
