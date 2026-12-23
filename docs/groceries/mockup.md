# Groceries Mockup Direction

> Status: Mockup direction accepted for next refinement
> Last updated: August 27, 2026
> Scope: Groceries section mockup only
> Local mockup: `src/app/groceries/page.tsx`
> Confluence source: `https://jfcjules.atlassian.net/wiki/spaces/LO/pages/3506204/Groceries`

This document records the current Groceries direction for Life OS. It captures
the Confluence user stories reviewed, the first local mockup, and the product
decisions made during browser review.

## 1. Source Stories

The Groceries mockup is based on the Confluence page `Groceries` in the `LO`
space and its child user stories:

- `US-01 - Add items to grocery list`
- `US-02 - Add quantities to grocery items`
- `US-03 - Create and manage multiple grocery lists`
- `US-04 - View grocery lists by ownership`
- `US-05 - Add tags to grocery items`
- `US-06 - Categorize grocery items`
- `US-07 - Assign stores to grocery items`
- `US-08 - Remove items from grocery list`
- `US-09 - Mark a shopping run as completed`
- `US-10 - Add shopping run total to expenses`
- `US-11 - Mark grocery items as done`

The older personal-space Confluence note `User stories - Groceries` was also
reviewed as origin context. The `LO` space page and full drafts are the current
working source.

## 2. Design Intent

Groceries should feel like a focused shopping tool, not a dashboard. The first
screen should help the user answer:

- Which grocery list am I working on?
- Which items are still needed?
- Which items have already been bought?
- How are items grouped by category or store?
- Has the shopping run total been recorded?
- Has that total already been sent to Finance?

The UI should stay aligned with Life OS visual direction:

- Calm, soft, premium, and minimal.
- Reuse the app shell, sidebar, panels, cards, buttons, chips, and row patterns.
- Keep the page operational and scannable.
- Avoid grocery delivery, online ordering, automatic price lookup, barcode
  scanning, inventory tracking, or automatic finance sync.

## 3. Current Page Composition

The local mockup uses this desktop structure:

```text
Groceries
  Header
    Title: Groceries
    Description
    Add list
    Add item

  Summary cards
    Current list
    Still needed
    Picked up
    Shopping total

  Three-column workspace
    Lists rail
      Status filter: Active / Completed / Archived
      Grocery list cards

    Active list panel
      Selected list title
      List status
      Progress
      Group by Category / Store
      Tag filter
      Collapsible item groups
      Grocery item rows

    Shopping run rail
      Total
      Finance status
      Edit total / Add total
      Complete shopping / Reactivate shopping
      Send to expenses
      Archive list
      Quick add item mock form
      Store summary
```

The first implementation lives in:

- `src/app/groceries/page.tsx`
- `src/features/groceries/components/groceries-workspace.tsx`
- `src/features/groceries/data.ts`
- `src/features/groceries/types.ts`

## 4. Product Decisions From Review

### Personal and Couple

Do not show `All / Personal / Couple` as a local Groceries filter.

Decision:

- The main sidebar space control owns `Personal` versus `Couple`.
- Groceries should not mix personal and couple lists inside the same local
  screen state.
- Grocery list ownership can still exist in the data model, but it should not be
  used as an in-page filter for this screen.

Reason:

- The user should choose the current life space once in the global shell.
- Groceries should then show the lists for that current space only.

### List Status Filter

Replace the local ownership filter with:

```text
Active
Completed
Archived
```

Decision:

- `Active` shows lists that are still in use.
- `Completed` shows shopping runs that were finished but still useful as
  reference.
- `Archived` keeps old lists out of the everyday rail without deleting them.

Open follow-up:

- Decide whether archived lists live in the same rail, a secondary view, or a
  future archive page.

### Categories

The category grouping direction is accepted.

Decision:

- Grouping grocery items by category works well visually.
- Category sections should be collapsible so long lists stay calm.
- Store grouping remains useful as an alternate grouping mode.

Current category list:

- Fruits
- Vegetables
- Poultry
- Meat
- Seafood
- Dairy
- Bakery
- Grains & Pasta
- Snacks
- Beverages
- Frozen
- Pantry
- Household
- Other

### Item Actions

Grocery item rows should follow the Finance expense row action style.

Decision:

- Replace text markers such as `E` and `x` with icon-only buttons.
- Use a pencil icon for edit.
- Use a trash can icon for remove.
- Keep actions beside item details/amount, visually similar to Expenses.

### Purchased Item Flow

There should be a dedicated action for marking an item as bought/acquired.

Decision:

- Each grocery item row should include a purchased action.
- Selecting it opens a modal.
- The modal confirms:
  - units bought
  - unit
  - price paid
- Saving the modal marks the item as done and stores the purchased quantity and
  item price.

Open wording:

- Final label still needs a product language decision: `Bought`, `Purchased`,
  `Acquired`, or another friendlier term.

### Price Paid Per Item

After an item has a price, the item row should show it.

Decision:

- Show the planned quantity and store as before.
- Also show purchased quantity and price paid once captured.
- The right-side amount treatment should feel similar to the amount in Finance
  expense rows.

Important scope note:

- Item prices do not automatically calculate the shopping run total yet.
- The shopping run total remains a manually entered total unless a future story
  explicitly changes that behavior.

### Shopping Run And Finance

The shopping run panel should preserve the Confluence Finance connection.

Decision:

- A shopping run can have a manually entered total.
- A shopping run can be completed without a total.
- When a total exists, the user can send it to Finance.
- Once sent, the UI should indicate that an expense already exists to prevent
  duplicate expenses.
- Editing the total after sending should not silently update the Finance expense.

## 5. Mockup Behavior Implemented

The current mockup supports lightweight local interactions:

- Select a grocery list.
- Filter lists by status.
- Toggle item done state.
- Open a purchased-item modal.
- Save purchased quantity, unit, and price.
- Collapse and expand category/store groups.
- Switch grouping between category and store.
- Filter items by grocery status tag.
- Mark a shopping run completed or active.
- Mark a run as sent to expenses.
- Archive the selected list.

This is still mockup behavior. It does not persist to a database and should not
be treated as the final data architecture.

## 6. Out Of Scope For This Mockup

- Grocery delivery or online shopping integrations.
- Real-time collaboration.
- Automatic product recommendations.
- Automatic category assignment.
- Automatic store detection.
- Price comparison.
- Automatic price lookup.
- Barcode scanning.
- Receipt scanning.
- Inventory or pantry management.
- Recipe or meal-plan integration.
- Automatically calculating the shopping run total from individual item prices.
- Automatically creating Finance expenses without user confirmation.

## 7. Verification

The local mockup was verified with:

```bash
npm run lint
npm run build
```

The local route returned `200`:

```text
http://localhost:3000/groceries
```

## 8. Next Session

Recommended next steps:

- Decide final wording for the purchased item action.
- Decide whether item-level price capture belongs in `US-11`, a new story, or a
  revision to `US-10`.
- Decide whether archived lists should appear in the same left rail or a
  separate archive view.
- Decide if `Add list`, `Add item`, `Edit item`, `Remove item`, `Add total`, and
  `Archive list` should remain mockup-only or become the next implementation
  pass.
- Phone/mobile work is deferred and out of scope for the current pass.

## 9. September 2026 refinement

Confirmed by the user:

- Add and edit item flows use modals with name, quantity, unit, category, store,
  and tag. Remove the lateral sample form when refining those flows.
- Create lists with a name and inherit the global Personal/Couple space.
- Completing shopping requires confirmation with Complete shopping and Cancel.
- Prepare desktop empty states before production implementation.
- Phone/mobile work is out of scope for now (LOS-77 deferred).

List deletion is NOT rejected or approved for implementation: the user questioned
its proposed exclusion. Its entry point and confirmation still need mockup
refinement. Renaming also remains a visual refinement. Earlier open decisions
on archive placement and final purchase wording remain open.

### Desktop empty-state review

Preview: `/groceries/empty-states`.
Design task: https://jfcjules.atlassian.net/browse/LOS-79 (child of LOS-61).
Implementation story: LOS-78, pending design review.

The preview uses the existing shell and tokens with six selectable variants:

| Scenario | Message | Proposed action |
| --- | --- | --- |
| First use / no lists | Your next shopping run starts here | Add list |
| No active lists | No active shopping lists | Add list |
| No completed lists | No completed shopping runs yet | View active lists |
| No archived lists | Nothing archived yet | View active lists |
| Empty selected list | What do you need to pick up? | Add item |
| No tag matches | No items tagged Almost finished | Clear filter |

No-list states omit item metrics and shopping-run controls. An empty selected
list shows zero needed/done and No total. The filtered variant retains its real
sample list counts and Clear filter restores the three illustrative items.
Add list/item CTA treatments are visual references, not working save buttons.
This page is a desktop review artifact, not persisted product behavior or a
replacement for the existing Groceries workspace. The modal and confirmation
decisions above are recorded in Jira; those flows are not implemented by this
empty-state review page.

## 10. Local implementation

The main Groceries workspace now starts with an empty list and saves lists and
items in the current browser's localStorage. It supports creating, renaming,
and deleting lists; adding, editing, and removing items; recording purchases;
and completing, reactivating, and archiving shopping runs. The shopping total
is entered manually. Sending it to Expenses requires confirmation and creates
one local Finance expense; subsequent changes to the total do not update it.

The sidebar's space selector is not functional yet, so newly created lists use
Personal. Couple, synchronization between devices or people, and a shared
database remain future work. Local browser storage is not a backup.
