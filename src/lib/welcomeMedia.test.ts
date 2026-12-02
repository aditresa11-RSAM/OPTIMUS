import test from "node:test";
import assert from "node:assert/strict";
import {
  PORTRAIT_WELCOME_VIDEO_SRC,
  getYoutubeVideoId,
  isPortraitViewport,
  resolveWelcomeBackdropMode,
} from "./welcomeMedia";

test("isPortraitViewport detects portrait vs landscape accurately", () => {
  assert.equal(isPortraitViewport(390, 844), true);
  assert.equal(isPortraitViewport(360, 740), true);
  assert.equal(isPortraitViewport(768, 1024), true);
  assert.equal(isPortraitViewport(1440, 900), false);
  assert.equal(isPortraitViewport(1280, 720), false);
  assert.equal(isPortraitViewport(844, 390), false);
  assert.equal(isPortraitViewport(800, 800), false);
  assert.equal(isPortraitViewport(0, 844), false);
});

test("portrait mode always selects dedicated portrait video with audio toggle", () => {
  const result = resolveWelcomeBackdropMode({
    isPortrait: true,
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    videoUrl: "https://example.com/landscape.mp4",
    imageUrl: "https://example.com/bg.png",
  });

  assert.equal(result.kind, "portrait-video");
  assert.equal(result.src, PORTRAIT_WELCOME_VIDEO_SRC);
  assert.equal(result.hasAudioToggle, true);
});

test("landscape mode preserves existing YouTube / video / image priority untouched", () => {
  const yt = resolveWelcomeBackdropMode({
    isPortrait: false,
    youtubeUrl: "https://youtu.be/dQw4w9WgXcQ",
    videoUrl: "https://example.com/landscape.mp4",
    imageUrl: "https://example.com/bg.png",
  });
  assert.equal(yt.kind, "youtube");
  assert.equal(yt.youtubeId, "dQw4w9WgXcQ");
  assert.equal(yt.hasAudioToggle, false);

  const rawVideo = resolveWelcomeBackdropMode({
    isPortrait: false,
    videoUrl: "https://example.com/landscape.mp4",
    imageUrl: "https://example.com/bg.png",
  });
  assert.equal(rawVideo.kind, "video");
  assert.equal(rawVideo.src, "https://example.com/landscape.mp4");
  assert.equal(rawVideo.hasAudioToggle, true);

  const image = resolveWelcomeBackdropMode({
    isPortrait: false,
    imageUrl: "https://example.com/bg.png",
  });
  assert.equal(image.kind, "image");
  assert.equal(image.src, "https://example.com/bg.png");

  const fallback = resolveWelcomeBackdropMode({ isPortrait: false });
  assert.equal(fallback.kind, "fallback");
});

test("getYoutubeVideoId extracts 11-character IDs safely", () => {
  assert.equal(
    getYoutubeVideoId("https://www.youtube.com/watch?v=abcdefghijk"),
    "abcdefghijk",
  );
  assert.equal(getYoutubeVideoId("https://youtu.be/12345678901"), "12345678901");
  assert.equal(getYoutubeVideoId("not-a-youtube-url"), null);
  assert.equal(getYoutubeVideoId(""), null);
});
