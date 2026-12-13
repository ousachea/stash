import React from "react";
import { useSpriteInfo } from "src/hooks/sprite";
import TextUtils from "src/utils/text";

const shown = 12;

// picks `count` evenly spaced items, skipping the very first and last frames
export function spread<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  const step = items.length / (count + 1);
  return Array.from(
    { length: count },
    (_, i) => items[Math.round(step * (i + 1))]
  );
}

// A grid of frames from across the video, taken from the generated
// scrubber sprite; clicking one jumps the player there.
export const ScenePreviewGallery: React.FC<{
  vttPath?: string;
  onSelect: (seconds: number) => void;
}> = ({ vttPath, onSelect }) => {
  const sprites = useSpriteInfo(vttPath);
  if (!sprites?.length) return null;

  // whole sheet size, so a frame can be cropped with percentages at any width
  const sheetW = Math.max(...sprites.map((s) => s.x + s.w));
  const sheetH = Math.max(...sprites.map((s) => s.y + s.h));
  const pct = (offset: number, size: number, sheet: number) =>
    sheet === size ? 0 : (offset / (sheet - size)) * 100;

  return (
    <div className="scene-preview-gallery">
      {spread(sprites, shown).map((s) => (
        <button
          type="button"
          key={s.start}
          className="scene-preview-frame"
          title={TextUtils.secondsToTimestamp(s.start)}
          onClick={() => onSelect(s.start)}
          style={{
            aspectRatio: `${s.w} / ${s.h}`,
            backgroundImage: `url("${s.url}")`,
            backgroundSize: `${(sheetW / s.w) * 100}% ${(sheetH / s.h) * 100}%`,
            backgroundPosition: `${pct(s.x, s.w, sheetW)}% ${pct(s.y, s.h, sheetH)}%`,
          }}
        >
          <span>{TextUtils.secondsToTimestamp(s.start)}</span>
        </button>
      ))}
    </div>
  );
};
