// Needs a screenshot-capable test runner.
export const aboutAllowedFailures = ['about.dialog-screenshot.js']

// The source control badge fixture needs a bundling step that the benchmark does not run.
// The tests after it pass on their own, but fail in the shared page once source control is broken.
export const activityBarAllowedFailures = [
  'activity-bar.source-control-badge-updates-on-save.js',
  'activity-bar.source-control-selected-with-badge.js',
  'activity-bar.toggle-source-control-item.js',
  'activity-bar.toggle-unknown-item.js',
  'activity-bar.toggle-visibility.quick-pick.js',
  'activity-bar.update-downloaded-waiting-for-restart.js',
  'activity-bar.update-finished.js',
  'activity-bar.update-in-progress.js',
  'activity-bar.update-unknown-state.js',
  'activity-bar.window-resize.js',
  'z-activity-bar.custom-view-icon.invalid-image.js',
  'z-activity-bar.custom-view-icon.missing-image.js',
  'z-activity-bar.custom-view-icon.png.js',
  'z-activity-bar.custom-view-icon.svg.js',
  'z-activity-bar.custom-view-icon.tiny-png.js',
]

// These need extension fixtures or decorations that the benchmark server does not provide.
export const explorerAllowedFailures = [
  'viewlet.explorer-ignored-file-decoration-invalid-null.js',
  'viewlet.explorer-ignored-file-decoration-invalid-object.js',
  'viewlet.explorer-source-control-decoration.js',
  'viewlet.explorer.open-directory-cache.js',
]

// The chat view is not available, and the close folder test depends on state from earlier tests.
export const titleBarAllowedFailures = ['title-bar-menu-view-chat.js', 'title-bar-update-title-on-close-workspace.js']
