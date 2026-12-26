// Shared release number for the landing page and tuner.
const releaseBadge = document.createElement('small');
releaseBadge.textContent = 'v1.1.12';
releaseBadge.style.cssText = 'position:fixed;right:max(10px,env(safe-area-inset-right));bottom:max(6px,env(safe-area-inset-bottom));font:12px/1.5 monospace;color:#d6d0e3;background:#141319df;border-radius:6px;padding:1px 6px;pointer-events:none;z-index:10';
document.body.append(releaseBadge);
