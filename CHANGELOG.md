# Changelog

## 0.2.3 (unreleased)

- Add guides and API declarations for Table 0.2.7, Grid Layout 0.3.2, Sortable 0.1.10, and Capture 0.0.3. Earlier versions stay available.
- Explain in the Grid Layout React and Vue guides that `fitWidgetToColumns` keeps the resulting width within `maxW`, so a widget already wider than `maxW` shrinks. Version 0.2.2 had this note only for Core. It applies to 0.3.1 and 0.3.2.
- List React Server Components as unsupported for Table 0.2.7. Searches such as "RSC" and "서버 컴포넌트" return `UNSUPPORTED`; SSR searches return the guide.
- Narrow the Capture 0.0.3 note on a missing `window` to raster output and SVG output that is rebuilt. An unchanged SVG is returned without a `window`.
- Return the Capture section on browser support for the installed version. For 0.0.3, note that raster crop, watermarks, and limited element exclusion are available, and that only some raster downscaling is drawn in parts.

## 0.2.2 (2026-12-23)

- Narrow the item loss warning for shared trees in comins-sortable 0.1.9 to the case that still applies: the application changes the related areas, their parents or the moved item's descendants before a rollback. The 0.1.8 warning is unchanged.
- Add the column, arrange, fit and reset guide to Grid Layout Core with Core function names. State that Core has no reset function, how to rebuild the initial state, and that fitting one widget caps its width at `maxW` when the row has free space.
- Return the grid section first when a Sortable search only mentions a grid, including "그리드 예제" and "그리드에서 정렬 예제". Searches that exclude a grid, such as "그리드 말고 목록 정렬 예제", return the setup guide.
- Return the core concepts when a Korean Sortable search only asks for the principle, such as "구현원리" or "동작 원리", and the setup guide for more ways to ask how to build a sortable list.
- Guides, declarations and search results for comins-table and comins-capture are unchanged.

## 0.2.1 (2026-12-22)

- Add guides and API declarations for comins-sortable 0.1.9 and keep 0.1.8.
- Match the guides on the Comins website. Grid Layout 0.3.1, Sortable 0.1.8 and Capture 0.0.2 guides now use the text corrected after release, including column fitting, unused maximize and minimize events, nested tree updates, the Sortable 0.1.8 rollback defect, error handlers and Capture error codes.
- Use Core function names in Grid Layout Core sections and leave out renderer-only APIs. State Vue timing and slot names in Grid Layout Vue sections.
- Import `comins-capture` in the Capture function example instead of a repository build path.
- Return the setup guide first when a Sortable search only describes sorting a list by dragging, even without the word "example".
- Explain how to recover an invalid `contextId` with the package, version and framework in both READMEs.
- Guides, declarations and search results for comins-table are unchanged. The `available` list in `comins_resolve` now also includes Sortable 0.1.9.
- Correct the packaged Markdown files as well as the tool responses.

## 0.2.0 (2026-12-20)

- Add guides and API declarations for comins-sortable 0.1.8, comins-grid-layout 0.3.1 and comins-capture 0.0.2. Add comins-table 0.2.6 and keep 0.2.3 and 0.2.5 for React.
- Keep shared behavior notes for Vue, Svelte, Vanilla and Core when a guide section also contains React code. Leave out repository setup instructions and past validation records.
- State the import entry point in shared Grid Layout sections for Vue and Core, and include the props, commands, transfer and handle contracts that apply to them.
- Route install and general example questions to the quick start of the selected framework. Questions that name a feature keep their matching section first.
- Point an invalid `contextId` back to `comins_resolve` with the package, version and framework instead of the Table defaults.
- Scope search, imports and declarations to the selected framework. Capture uses a shared API with framework-specific examples.
- Include the Korean README and changelog in the npm package. Check all 15 package, version and framework combinations on installation in the package test.
- Add a maintainer command to compare bundled versions and integrity values with npm. Server lookups remain offline.

## 0.1.1 (2026-12-14)

- Rewrites the README in English with setup for each host, a first lookup with real responses, troubleshooting, and network and privacy notes. A Korean version is in the repository.
- The tools and the bundled documentation are unchanged from 0.1.0.

## 0.1.0 (2026-12-14)

- First npm release of the local stdio MCP server.
- Bundles Korean guides and API declarations for React with `comins-table` 0.2.3 and 0.2.5.
- Provides three tools to confirm documentation for the installed version, search it, and read the matching section or API declaration.
