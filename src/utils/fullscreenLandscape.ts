interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface LockableOrientation {
  lock?: (orientation: string) => Promise<void>;
}

export interface FullscreenLandscapeResult {
  fullscreen: boolean;
  orientationLocked: boolean;
}

export function isFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

/**
 * Requests browser fullscreen first, then attempts to lock screen orientation to landscape.
 * Must be invoked directly from a user gesture (click / touch).
 */
export async function enterFullscreenLandscape(): Promise<FullscreenLandscapeResult> {
  if (typeof document === 'undefined') {
    return { fullscreen: false, orientationLocked: false };
  }
  const el = document.documentElement as FullscreenElement;

  try {
    if (!isFullscreenActive()) {
      if (el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      } else if (el.msRequestFullscreen) {
        await el.msRequestFullscreen();
      }
    }
  } catch {
    // iOS Safari & some in-app browsers (Zalo/Messenger) block Fullscreen API
  }

  let orientationLocked = false;
  try {
    const orientation = screen.orientation as unknown as LockableOrientation | undefined;
    if (orientation?.lock) {
      // Try landscape-primary first, fallback to landscape
      try {
        await orientation.lock('landscape-primary');
        orientationLocked = true;
      } catch {
        await orientation.lock('landscape');
        orientationLocked = true;
      }
    }
  } catch {
    // iOS Safari, Zalo/FB in-app browsers, or devices with OS rotation lock reject this
    orientationLocked = false;
  }

  return {
    fullscreen: isFullscreenActive(),
    orientationLocked,
  };
}

export async function toggleFullscreenLandscape(): Promise<boolean> {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  if (isFullscreenActive()) {
    try {
      if (doc.exitFullscreen) {
        await doc.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // ignore
    }
    return false;
  }
  const res = await enterFullscreenLandscape();
  return res.fullscreen;
}
