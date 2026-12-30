# Architecture Notes

## Identified issues

- [x] Stale `.gitkeep` in `src/assets` -> removed it
- [x] Project is under Angular 18, who has a lot of vulnerabilities -> Migrated to Angular 22
- [ ] Pages spec files are still default, they don't test anything
  - [ ] Consider adding relevant tests
- [x] Obsolete `app` spec file -> Updated it as I migrated to Vitest
- [ ] In `src/assets/images`, `teleSport.png` is 168K and not used across the website
  - [ ] Either use it or delete the image
  - [ ] Consider using a `.webp` file instead if we use it
- [x] `console.log`s left in the project -> removed them
  - [x] Good for development, don't forget to remove them
- [x] The Http calls happen in the components -> created an `olympics` service
  - [x] Consider creating a service that will handle calls
  - [x] Once it's done, fetch the data from the `ngOnInit`
- [x] Redundant data `div`s in the `.html` files, inside the `split` class -> created a `total-card` component
  - [x] Consider splitting the blocks inside `@for` loops (easy once we introduce the computed)
  - [x] Blocks of type { title: string; data: number } -> went with { title: string; value: number }
- [ ] Use of `any`
  - [ ] Consider replacing with proper typing, that's what TypeScript is for
- [x] Raw `olympicUrl` in both pages -> declared once in the shared service file
  - [x] Consider using it only once in a service file along with the Http calls
- [ ] Unused errors
  - [ ] Consider either displaying the error message to the user, or handle errors
- [ ] Charts are never destroyed, so building a second one on the same canvas throws an error
  - [ ] Consider calling `chart?.destroy()` before generating another one
  - [ ] Destroy the chart in a `ngOnDestroy`, so it destroys it on leaving the page
- [x] Unused import `Router` in `country.component.ts` -> removed it
- [ ] Obsolete `README` file
  - [ ] Update it with what the project really has/does
- [ ] Obsolete `package.json`
  - [ ] Remove unused packages
- [ ] Incorrect country unhandled
  - [ ] Handle errors, point to `not-found`
- [x] Unused `.heading` class in `src/styles.scss` -> removed the class
  - [x] Either add a heading if relevant, or remove the class
- [ ] Redundant definition of `.center` in `not-found`
  - [ ] Rename the class in `not-found` and add it to the HTML file
  - [ ] Delete the `.center` in `not-found` if not necessary
- [ ] Unused `pipe()` across both pages
  - [ ] Either use it to format the received data or remove them
- [ ] Use of two `subscribe` calls, and the second call depends on the first, but since it's an Http call, it will never catch the new changes except on reload
  - [ ] Consider using a `switchMap` on the `route` subscription so it does an Http call every time its value changes
- [ ] Unnecessary type conversion on athlete and medal counts in `country.component.ts` - type in JSON is already a number
  - [ ] Consider summing the numbers directly
- [x] Use of `{{ pieChart }}` and `{{ lineChart }}` between `canvas` tags -> removed them
  - [x] Consider removing them so we don't end up with a screen reader reading out "object Object"
- [ ] Unable to read charts data from a screen reader and access countries data from the keyboard
  - [ ] Consider adding a list of links for each of the Pie chart's countries and their medals count from the homepage, to be able to both read them out and access them easily with the keyboard
- [x] Deprecated `subscribe` signatures (callbacks passed by position) -> now using the modern keys
  - [x] Consider moving to a modern object with named keys: `next:` and `error:`

## Proposed Architecture

This architecture groups files by role, which is a common approach in Angular projects. It makes it easy to know where to find a file or add a new one, and it suits an app of this size. If the app grows a lot, we could group files by feature instead.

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

Would contain all pages. I define a page as one folder per available URL.

3. Services

Would contain API calls, as well as the calculations made on the data they return (totals, number of Olympics participations,...). Pages only display the results: they don't need to know how the JSON is structured or how the totals are worked out. If the data changes, we only update the service.

4. Models

Would contain types used in the project that come from the backend.

### Why not a `modules` folder?

As we migrate to a new version of Angular, we'll be moving away from `NgModules` to Angular's modern standalone setup with root-provided services (don't forget to add `providedIn: 'root'`).

### Why aren't we keeping the `core` folder?

It's easier to keep the `services` and `models` in root of the `src/app` folder. It means a flatter hierarchy and shorter imports, while being less ambiguous.
