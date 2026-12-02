export const PORTRAIT_WELCOME_VIDEO_SRC =
  "/assets/aistudio/gemini_generated_video_bea609b4_fee255ff.mp4";

export interface WelcomeBackdropInput {
  isPortrait: boolean;
  youtubeUrl?: string;
  videoUrl?: string;
  imageUrl?: string;
}

export type WelcomeBackdropResolution =
  | {
      kind: "portrait-video";
      src: string;
      youtubeId: null;
      hasAudioToggle: true;
    }
  | {
      kind: "youtube";
      src: string;
      youtubeId: string;
      hasAudioToggle: false;
    }
  | {
      kind: "video";
      src: string;
      youtubeId: null;
      hasAudioToggle: true;
    }
  | {
      kind: "image";
      src: string;
      youtubeId: null;
      hasAudioToggle: false;
    }
  | {
      kind: "fallback";
      src: "";
      youtubeId: null;
      hasAudioToggle: false;
    };

/**
 * Returns true when the viewport is strictly in portrait orientation (mobile/vertical).
 * Landscape and square viewports return false so desktop/landscape media stays unchanged.
 */
export function isPortraitViewport(width: number, height: number): boolean {
  if (!Number.isFinite(width) || !Number.isFinite(height)) return false;
  if (width <= 0 || height <= 0) return false;
  return height > width;
}

export function getYoutubeVideoId(url?: string): string | null {
  if (!url) return null;
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

/**
 * Resolves the welcome screen media backdrop:
 * - Portrait/mobile mode always renders the dedicated 9:16 portrait video.
 * - Landscape/desktop mode preserves the exact configured Supabase media unchanged.
 */
export function resolveWelcomeBackdropMode(
  input: WelcomeBackdropInput,
): WelcomeBackdropResolution {
  if (input.isPortrait) {
    return {
      kind: "portrait-video",
      src: PORTRAIT_WELCOME_VIDEO_SRC,
      youtubeId: null,
      hasAudioToggle: true,
    };
  }

  const ytId = getYoutubeVideoId(input.youtubeUrl);
  if (ytId) {
    return {
      kind: "youtube",
      src: `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${ytId}&showinfo=0&rel=0&iv_load_policy=3&enablejsapi=1`,
      youtubeId: ytId,
      hasAudioToggle: false,
    };
  }

  if (input.videoUrl) {
    return {
      kind: "video",
      src: input.videoUrl,
      youtubeId: null,
      hasAudioToggle: true,
    };
  }

  if (input.imageUrl) {
    return {
      kind: "image",
      src: input.imageUrl,
      youtubeId: null,
      hasAudioToggle: false,
    };
  }

  return {
    kind: "fallback",
    src: "",
    youtubeId: null,
    hasAudioToggle: false,
  };
}
