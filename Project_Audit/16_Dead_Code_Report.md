# Dead Code Report

## Current Active Code Candidates

### Likely Dead Variables

1. `thisMonth` in `getSecondaryData()`
- Computed but never used.

2. `rsmMap` in `getBankWiseReport()`
- Built from `Hierarchy` but never read afterward.

3. `selectedDate` and `selectedDealer` parameters in `renderFilteredReport()`
- Passed in but not used in rendering logic.

## Likely Unused CSS

These classes appear defined but unused in active markup/script:

- `.progress-secondary`
- `.progress-track`
- `.status-indicator`
- `.status-good`
- `.status-warning`
- `.status-bad`

## Historical Dead/Removed Assets

Git shows deleted files that are not part of the current runtime:

- `.vscode/launch.json`
- `PrintView.html`
- `manifest.json`
- `service-worker.js`

Assessment:

- `service-worker.js` is explicitly a disabled placeholder in history
- `manifest.json` indicates removed PWA intent
- `PrintView.html` indicates removed print/export feature

## Risk

Dead code is not the biggest problem here, but it signals drifting requirements and copy/paste growth without cleanup.
