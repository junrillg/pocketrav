# Design

Source of truth for values: the commented `:root` block in `src/app.css`. This file
records the direction and the reasons; it does not repeat the numbers.

## Direction

- **Mode:** Operate. The user completes a task (find a ticket, show the code) under
  pressure. Scanability and native iOS expectations beat expression.
- **Scene:** a gate or bus door, outdoors, bright light, one hand. That picks a light
  theme with near-black ink and large type. Dark mode exists for night use, by colour
  tokens only.
- **Colour strategy:** Restrained. Cool neutrals, one cobalt action accent, and one
  green reserved only for "valid today". Red only for destructive actions. The green
  never appears on buttons, so "today" can't be mistaken for "tap here".
- **Type:** the iOS system face, iOS-like sizes (17px body, 34px large title). Titles
  in the list are 20px so a ticket is readable at arm's length. Tabular numerals so
  dates and times line up.
- **Shape:** soft rounded rows (20px) and controls (12px), a light two-layer shadow for
  raised surfaces. No cards inside cards.

## Screen notes for later tasks

- **List:** date group headings in `--text-xl`. A ticket valid today gets a
  `--color-today-soft` row and a solid `--color-today` "Valid today" badge (text, not
  colour alone). Past is collapsed at the bottom.
- **QR viewer:** `--color-qr-bg` (pure white) in both themes, full bleed with
  `position: fixed; inset: 0`, crop centred as large as fits, label and close button
  outside the code area, clear of `--safe-*` insets.
- **Form:** inputs at `--text-md` (avoids iOS focus zoom), `--tap-min` height,
  `--color-border-strong` outlines. Save button `--tap-primary` tall, near the bottom.
- **Settings:** destructive actions in `--color-danger`, each confirmed.

## Not decided

- App icon and logo (repo-presentation task).
- Dynamic Type support (`font: -apple-system-body`) was skipped to keep layout predictable.
