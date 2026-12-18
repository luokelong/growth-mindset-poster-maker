import React from 'react';
import type {
  HostTier,
  PaperConfig,
  PosterCopyData,
  PosterId,
  ThemeId,
} from '../types/print';
import {
  POSTER_META,
  THEME_OPTIONS,
  THEME_PALETTES,
  type PosterThemePalette,
} from '../data/posters';

export interface PosterCanvasProps {
  enabledPosterIds: PosterId[];
  copy: PosterCopyData;
  attribution: string;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

const CHAR_WIDTH_FACTORS: Record<string, number> = {
  I: 0.34,
  J: 0.56,
  L: 0.58,
  F: 0.62,
  E: 0.66,
  T: 0.64,
  P: 0.66,
  B: 0.68,
  R: 0.7,
  S: 0.66,
  C: 0.72,
  G: 0.76,
  O: 0.78,
  Q: 0.78,
  D: 0.74,
  H: 0.74,
  N: 0.74,
  U: 0.74,
  A: 0.72,
  V: 0.7,
  K: 0.7,
  X: 0.7,
  Y: 0.68,
  Z: 0.64,
  M: 0.88,
  W: 0.94,
  ' ': 0.36,
  '!': 0.34,
  '.': 0.32,
  ',': 0.32,
  "'": 0.28,
  '-': 0.42,
  '&': 0.74,
  '?': 0.6,
};

function charWidthFactor(ch: string): number {
  const upper = ch.toUpperCase();
  return CHAR_WIDTH_FACTORS[upper] ?? 0.68;
}

function estimateWordUnits(text: string, trackingRatio = 0.06): number {
  const chars = Array.from(text);
  if (chars.length === 0) return 1;
  let total = 0;
  for (let i = 0; i < chars.length; i += 1) {
    total += charWidthFactor(chars[i]);
    if (i < chars.length - 1) {
      total += trackingRatio;
    }
  }
  return Math.max(total, 0.5);
}

function fitFontSize(
  text: string,
  maxWidth: number,
  maxFontSize: number,
  minFontSize: number,
  trackingRatio = 0.06
): number {
  const units = estimateWordUnits(text, trackingRatio);
  const raw = maxWidth / units;
  return Math.max(minFontSize, Math.min(maxFontSize, raw));
}

function wrapIntoLines(text: string, maxCharsPerLine: number, maxLines = 2): string[] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return [''];
  if (clean.length <= maxCharsPerLine || maxLines <= 1) {
    return [clean];
  }

  const words = clean.split(' ');
  if (words.length === 1) {
    return [clean];
  }

  if (maxLines === 2) {
    let bestSplit = 1;
    let bestScore = Number.POSITIVE_INFINITY;
    for (let i = 1; i < words.length; i += 1) {
      const first = words.slice(0, i).join(' ');
      const second = words.slice(i).join(' ');
      const longest = Math.max(first.length, second.length);
      const diff = Math.abs(first.length - second.length);
      const score = longest * 3 + diff;
      if (score < bestScore) {
        bestScore = score;
        bestSplit = i;
      }
    }
    return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
  }

  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

/**
 * Subtle 100% pure-vector archival book/dictionary page backdrop for Vintage Boho.
 * Built strictly with flat rectangles and hairline rules (zero filters or gradients).
 */
function ArchivalBookBackdrop({
  widthPt,
  heightPt,
  marginPt,
  inkColor,
  ruleColor,
}: {
  widthPt: number;
  heightPt: number;
  marginPt: number;
  inkColor: string;
  ruleColor: string;
}) {
  const padX = marginPt - 8;
  const topY = marginPt - 6;
  const bottomY = heightPt - marginPt + 6;
  const usableW = widthPt - padX * 2;
  const colGap = 16;
  const colW = (usableW - colGap) / 2;
  const leftColX = padX;
  const rightColX = padX + colW + colGap;
  const dividerX = padX + colW + colGap / 2;

  const lineStartY = topY + 18;
  const lineEndY = bottomY - 12;
  const linePitch = 7.4;
  const rowCount = Math.floor((lineEndY - lineStartY) / linePitch);

  const widthPattern = [
    0.96, 0.91, 0.98, 0.87, 0.94, 0.72, 0, 0.93, 0.97, 0.89, 0.95, 0.82, 0.61, 0,
    0.96, 0.92, 0.97, 0.86, 0.94, 0.9, 0.68, 0, 0.95, 0.88, 0.96, 0.91, 0.77, 0,
  ];

  const bars: React.ReactNode[] = [];
  for (let row = 0; row < rowCount; row += 1) {
    const y = lineStartY + row * linePitch;
    const leftFactor = widthPattern[row % widthPattern.length];
    const rightFactor = widthPattern[(row + 11) % widthPattern.length];

    if (leftFactor > 0) {
      const isParagraphStart = row > 0 && widthPattern[(row - 1) % widthPattern.length] === 0;
      const indent = isParagraphStart ? 10 : 0;
      bars.push(
        <rect
          key={`l-${row}`}
          x={leftColX + indent}
          y={y}
          width={Math.max(24, colW * leftFactor - indent)}
          height={2.1}
          rx={0.5}
          fill={inkColor}
        />
      );
    }

    if (rightFactor > 0) {
      const isParagraphStart =
        row > 0 && widthPattern[(row + 10) % widthPattern.length] === 0;
      const indent = isParagraphStart ? 10 : 0;
      bars.push(
        <rect
          key={`r-${row}`}
          x={rightColX + indent}
          y={y}
          width={Math.max(24, colW * rightFactor - indent)}
          height={2.1}
          rx={0.5}
          fill={inkColor}
        />
      );
    }
  }

  return (
    <g aria-hidden="true">
      {/* Subtle running header & column rules */}
      <line
        x1={padX}
        y1={topY + 10}
        x2={widthPt - padX}
        y2={topY + 10}
        stroke={ruleColor}
        strokeWidth={0.75}
      />
      <rect x={padX} y={topY + 2} width={54} height={2.8} rx={0.6} fill={ruleColor} />
      <rect
        x={widthPt / 2 - 28}
        y={topY + 2}
        width={56}
        height={2.8}
        rx={0.6}
        fill={ruleColor}
      />
      <rect
        x={widthPt - padX - 24}
        y={topY + 2}
        width={24}
        height={2.8}
        rx={0.6}
        fill={ruleColor}
      />

      <line
        x1={dividerX}
        y1={lineStartY - 2}
        x2={dividerX}
        y2={lineEndY}
        stroke={ruleColor}
        strokeWidth={0.65}
      />

      {bars}

      <line
        x1={padX}
        y1={bottomY - 6}
        x2={widthPt - padX}
        y2={bottomY - 6}
        stroke={ruleColor}
        strokeWidth={0.7}
      />
    </g>
  );
}

/**
 * Renders a display word with letter-by-letter flat color cycling and
 * deterministic horizontal advance math compatible with svg2pdf.js.
 */
function MultiColorDisplayLine({
  text,
  centerX,
  y,
  maxWidth,
  maxFontSize,
  minFontSize = 20,
  palette,
  colorOffset = 0,
  playfulTilt = false,
  trackingRatio = 0.07,
}: {
  text: string;
  centerX: number;
  y: number;
  maxWidth: number;
  maxFontSize: number;
  minFontSize?: number;
  palette: PosterThemePalette;
  colorOffset?: number;
  playfulTilt?: boolean;
  trackingRatio?: number;
}) {
  const clean = text.trim().toUpperCase();
  if (!clean) return null;

  const chars = Array.from(clean);
  const fontSize = fitFontSize(clean, maxWidth, maxFontSize, minFontSize, trackingRatio);
  const totalUnits = estimateWordUnits(clean, trackingRatio);
  const totalWidth = totalUnits * fontSize;
  let cursorX = centerX - totalWidth / 2;
  let colorCursor = colorOffset;

  const tilts = [-3.2, 2.4, -1.8, 3.0, -2.5, 1.9, -2.8, 2.2];
  const yBumps = [-2.2, 2.0, -1.5, 2.5, -1.8, 1.6];

  return (
    <g>
      {chars.map((ch, idx) => {
        const w = charWidthFactor(ch) * fontSize;
        const cx = cursorX + w / 2;
        cursorX += w + (idx < chars.length - 1 ? trackingRatio * fontSize : 0);

        if (ch === ' ') {
          return null;
        }

        const fill = palette.accentCycle[colorCursor % palette.accentCycle.length];
        const angle = playfulTilt ? tilts[colorCursor % tilts.length] : 0;
        const dy = playfulTilt ? yBumps[colorCursor % yBumps.length] : 0;
        colorCursor += 1;

        return (
          <text
            key={`${idx}-${ch}`}
            x={cx}
            y={y + dy}
            fill={fill}
            fontFamily={palette.displayFont}
            fontSize={fontSize}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="central"
            transform={angle !== 0 ? `rotate(${angle} ${cx} ${y + dy})` : undefined}
          >
            {ch}
          </text>
        );
      })}
    </g>
  );
}

/**
 * Poster 1: "I AM" Affirmations Stack
 */
function IAmPosterContent({
  copy,
  palette,
  centerX,
  innerW,
  artTop,
  artH,
}: {
  copy: PosterCopyData;
  palette: PosterThemePalette;
  centerX: number;
  innerW: number;
  artTop: number;
  artH: number;
}) {
  const lines = copy.iAmLines;
  const maxTextW = innerW - 44;
  const topPad = 42;
  const bottomPad = 36;
  const stepY =
    lines.length > 1 ? (artH - topPad - bottomPad) / (lines.length - 1) : 0;

  return (
    <g>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim().toUpperCase();
        if (!line) return null;
        const y = artTop + topPad + idx * stepY;
        const fontSize = fitFontSize(line, maxTextW, 38, 18, 0.11);
        const fill = palette.accentCycle[idx % palette.accentCycle.length];

        return (
          <text
            key={`iam-${idx}`}
            x={centerX}
            y={y}
            fill={fill}
            fontFamily={palette.displayFont}
            fontSize={fontSize}
            fontWeight={700}
            letterSpacing={2.1}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {line}
          </text>
        );
      })}
    </g>
  );
}

/**
 * Poster 2: "I CAN DO HARD THINGS" Bold Multicolor Block Display
 */
function HardThingsPosterContent({
  copy,
  palette,
  centerX,
  innerW,
  artTop,
  artH,
}: {
  copy: PosterCopyData;
  palette: PosterThemePalette;
  centerX: number;
  innerW: number;
  artTop: number;
  artH: number;
}) {
  const lines = copy.hardThingsLines;
  const nonEmptyCount = Math.max(1, lines.length);
  const usableTop = artTop + 56;
  const usableBottom = artTop + artH - 48;
  const stepY =
    nonEmptyCount > 1 ? (usableBottom - usableTop) / (nonEmptyCount - 1) : 0;
  const maxLineW = innerW - 36;
  const playfulTilt = palette.id === 'vintage-boho' || palette.id === 'soft-morandi';

  const preferredSizes = [108, 102, 102, 96, 86];
  const colorOffsets = [2, 1, 0, 4, 1];

  return (
    <g>
      {lines.map((line, idx) => {
        const y = usableTop + idx * stepY;
        const maxSize = preferredSizes[idx % preferredSizes.length];
        return (
          <MultiColorDisplayLine
            key={`hard-${idx}`}
            text={line}
            centerX={centerX}
            y={y}
            maxWidth={maxLineW}
            maxFontSize={maxSize}
            minFontSize={28}
            palette={palette}
            colorOffset={colorOffsets[idx % colorOffsets.length]}
            playfulTilt={playfulTilt}
            trackingRatio={0.08}
          />
        );
      })}
    </g>
  );
}

/**
 * Poster 3: "GROWTH MINDSET" Fixed -> Growth Comparison Chart
 */
function GrowthChartPosterContent({
  copy,
  palette,
  centerX,
  innerX,
  innerW,
  artTop,
  artH,
}: {
  copy: PosterCopyData;
  palette: PosterThemePalette;
  centerX: number;
  innerX: number;
  innerW: number;
  artTop: number;
  artH: number;
}) {
  const padX = 18;
  const contentX = innerX + padX;
  const contentW = innerW - padX * 2;
  const headingY = artTop + 34;
  const subtitleY = artTop + 66;

  const listTop = artTop + 96;
  const listBottom = artTop + artH - 18;
  const rowCount = copy.growthPairs.length;
  const rowGap = 15;
  const rowH = Math.min(62, (listBottom - listTop - rowGap * (rowCount - 1)) / rowCount);

  const arrowGapW = 46;
  const leftBoxW = Math.round((contentW - arrowGapW) * 0.45);
  const rightBoxW = contentW - arrowGapW - leftBoxW;
  const leftBoxX = contentX;
  const rightBoxX = leftBoxX + leftBoxW + arrowGapW;
  const arrowStartX = leftBoxX + leftBoxW + 8;
  const arrowEndX = rightBoxX - 8;

  const subtitleText = copy.growthSubtitle.trim().toUpperCase();
  const subtitleSize = fitFontSize(subtitleText || 'GROWTH', contentW, 13.5, 9.5, 0.08);

  return (
    <g>
      <MultiColorDisplayLine
        text={copy.growthHeading || 'GROWTH MINDSET'}
        centerX={centerX}
        y={headingY}
        maxWidth={contentW}
        maxFontSize={42}
        minFontSize={20}
        palette={palette}
        colorOffset={1}
        trackingRatio={0.07}
      />

      {subtitleText ? (
        <text
          x={centerX}
          y={subtitleY}
          fill={palette.subtitleFill}
          fontFamily={palette.bodyFont}
          fontSize={subtitleSize}
          fontWeight={700}
          letterSpacing={0.9}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {subtitleText}
        </text>
      ) : null}

      {copy.growthPairs.map((pair, idx) => {
        const y = listTop + idx * (rowH + rowGap);
        const midY = y + rowH / 2;
        const fixedLines = wrapIntoLines(pair.fixed.toUpperCase(), 20, 2);
        const growthLines = wrapIntoLines(pair.growth.toUpperCase(), 24, 2);
        const fixedFontSize = fixedLines.some((l) => l.length > 18) ? 9.5 : 10.5;
        const growthFontSize = growthLines.some((l) => l.length > 22) ? 9.5 : 10.5;
        const growthFill = palette.growthBoxFills[idx % palette.growthBoxFills.length];

        return (
          <g key={`pair-${idx}`}>
            {/* Fixed Mindset Box (Left) */}
            <rect
              x={leftBoxX}
              y={y}
              width={leftBoxW}
              height={rowH}
              rx={7}
              fill={palette.fixedBoxFill}
              stroke={palette.fixedBoxStroke}
              strokeWidth={palette.outlineMode ? 1.1 : 0.75}
            />
            {fixedLines.map((line, lineIdx) => {
              const offset =
                fixedLines.length === 1 ? 0 : lineIdx === 0 ? -7 : 7;
              return (
                <text
                  key={`f-${lineIdx}`}
                  x={leftBoxX + leftBoxW / 2}
                  y={midY + offset}
                  fill={palette.fixedBoxText}
                  fontFamily={palette.bodyFont}
                  fontSize={fixedFontSize}
                  fontWeight={700}
                  letterSpacing={0.3}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {line}
                </text>
              );
            })}

            {/* Transition Arrow */}
            <line
              x1={arrowStartX}
              y1={midY}
              x2={arrowEndX - 3}
              y2={midY}
              stroke={palette.arrowStroke}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <polyline
              points={`${arrowEndX - 8},${midY - 4.5} ${arrowEndX - 1.5},${midY} ${arrowEndX - 8},${midY + 4.5}`}
              fill="none"
              stroke={palette.arrowStroke}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Growth Mindset Box (Right) */}
            <rect
              x={rightBoxX}
              y={y}
              width={rightBoxW}
              height={rowH}
              rx={7}
              fill={growthFill}
              stroke={palette.growthBoxStroke ?? 'none'}
              strokeWidth={palette.growthBoxStroke ? 1.25 : 0}
            />
            {growthLines.map((line, lineIdx) => {
              const offset =
                growthLines.length === 1 ? 0 : lineIdx === 0 ? -7 : 7;
              return (
                <text
                  key={`g-${lineIdx}`}
                  x={rightBoxX + rightBoxW / 2}
                  y={midY + offset}
                  fill={palette.growthBoxText}
                  fontFamily={palette.bodyFont}
                  fontSize={growthFontSize}
                  fontWeight={700}
                  letterSpacing={0.3}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {line}
                </text>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/**
 * Poster 4: "MISTAKES are PROOF you are TRYING"
 */
function MistakesProofPosterContent({
  copy,
  palette,
  centerX,
  innerW,
  artTop,
  artH,
}: {
  copy: PosterCopyData;
  palette: PosterThemePalette;
  centerX: number;
  innerW: number;
  artTop: number;
  artH: number;
}) {
  const maxW = innerW - 32;
  const [line1, line2, line3, line4, line5] = copy.mistakesLines;

  const y1 = artTop + artH * 0.16;
  const y2 = artTop + artH * 0.33;
  const y3 = artTop + artH * 0.50;
  const y4 = artTop + artH * 0.67;
  const y5 = artTop + artH * 0.84;

  const scriptSize1 = fitFontSize(line2 || 'are', maxW * 0.72, 62, 28, 0.04);
  const scriptSize2 = fitFontSize(line4 || 'you are', maxW * 0.78, 56, 26, 0.04);

  return (
    <g>
      <MultiColorDisplayLine
        text={line1}
        centerX={centerX}
        y={y1}
        maxWidth={maxW}
        maxFontSize={82}
        minFontSize={28}
        palette={palette}
        colorOffset={2}
        trackingRatio={0.05}
      />

      {line2.trim() ? (
        <g>
          {palette.id === 'classic-navy' ? (
            <>
              <line
                x1={centerX - 130}
                y1={y2}
                x2={centerX - 66}
                y2={y2}
                stroke={palette.cornerAccent ?? '#A6864B'}
                strokeWidth={0.9}
              />
              <line
                x1={centerX + 66}
                y1={y2}
                x2={centerX + 130}
                y2={y2}
                stroke={palette.cornerAccent ?? '#A6864B'}
                strokeWidth={0.9}
              />
            </>
          ) : null}
          <text
            x={centerX}
            y={y2}
            fill={palette.scriptFill}
            fontFamily={palette.scriptFont}
            fontSize={scriptSize1}
            fontStyle="italic"
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {line2.trim()}
          </text>
        </g>
      ) : null}

      <MultiColorDisplayLine
        text={line3}
        centerX={centerX}
        y={y3}
        maxWidth={maxW}
        maxFontSize={88}
        minFontSize={28}
        palette={palette}
        colorOffset={4}
        trackingRatio={0.06}
      />

      {line4.trim() ? (
        <text
          x={centerX}
          y={y4}
          fill={palette.scriptFill}
          fontFamily={palette.scriptFont}
          fontSize={scriptSize2}
          fontStyle="italic"
          fontWeight={400}
          textAnchor="middle"
          dominantBaseline="central"
        >
          {line4.trim()}
        </text>
      ) : null}

      <MultiColorDisplayLine
        text={line5}
        centerX={centerX}
        y={y5}
        maxWidth={maxW}
        maxFontSize={84}
        minFontSize={28}
        palette={palette}
        colorOffset={0}
        trackingRatio={0.06}
      />
    </g>
  );
}

/**
 * Poster 5: "IT IS OKAY TO" — 7 Illustrated Hardcover Books in 3/4 Perspective
 */
function OkayBooksPosterContent({
  copy,
  palette,
  centerX,
  innerW,
  artTop,
  artH,
}: {
  copy: PosterCopyData;
  palette: PosterThemePalette;
  centerX: number;
  innerW: number;
  artTop: number;
  artH: number;
}) {
  const headingText = copy.okayHeading.trim().toUpperCase() || 'IT IS OKAY TO';
  const headingSize = fitFontSize(headingText, innerW - 44, 42, 22, 0.11);
  const headingY = artTop + 46;

  const books = copy.okayBooks;
  const bookCount = books.length;
  const topCoverDepth = 36;
  const stackTopY = artTop + 132;
  const stackBottomY = artTop + artH - 30;
  const bookH = Math.min(68, (stackBottomY - stackTopY) / bookCount);

  const scaleFactor = Math.min(1, (innerW - 72) / 430);
  const spineWidths = [292, 310, 304, 322, 308, 326, 336];
  const xOffsets = [-8, -14, -4, -12, -6, -15, -10];
  const pageDepthX = Math.round(78 * scaleFactor);
  const pageLiftY = Math.round(22 * scaleFactor);

  return (
    <g>
      <text
        x={centerX}
        y={headingY}
        fill={palette.headingFill}
        fontFamily={palette.displayFont}
        fontSize={headingSize}
        fontWeight={700}
        letterSpacing={3.2}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {headingText}
      </text>

      {/* Render bottom-to-top so upper books overlap cleanly */}
      {books
        .map((label, idx) => ({ label, idx }))
        .reverse()
        .map(({ label, idx }) => {
          const spec = palette.bookSpecs[idx % palette.bookSpecs.length];
          const spineW = Math.round(spineWidths[idx % spineWidths.length] * scaleFactor);
          const totalVisualW = spineW + pageDepthX;
          const baseX = centerX - totalVisualW / 2 + xOffsets[idx % xOffsets.length];
          const topY = stackTopY + idx * bookH;
          const bottomY = topY + bookH;
          const rightSpineX = baseX + spineW;
          const farRightX = rightSpineX + pageDepthX;

          // Perspective coordinates for the right-side cream page block
          const pageTopY = topY + 4;
          const pageBottomY = bottomY - 4;
          const farTopY = pageTopY - pageLiftY;
          const farBottomY = pageBottomY - pageLiftY;

          // Perspective coordinates for the visible cover ledge above each book
          const topCoverBackLeftX = baseX + pageDepthX;
          const topCoverBackY = topY - (idx === 0 ? topCoverDepth : pageLiftY);

          const spineLabel = label.trim().toUpperCase();
          const spineFontSize = fitFontSize(
            spineLabel || 'OKAY',
            spineW - 36,
            21,
            11.5,
            0.08
          );

          return (
            <g key={`book-${idx}`}>
              {/* Top cover face (full lid on top book, subtle perspective ledge on lower books) */}
              <polygon
                points={`${baseX + 3},${topY} ${topCoverBackLeftX},${topCoverBackY} ${farRightX + 4},${topCoverBackY + (idx === 0 ? 12 : 0)} ${rightSpineX},${topY}`}
                fill={spec.topFill}
                stroke={spec.stroke}
                strokeWidth={palette.outlineMode ? 1.15 : 0.8}
                strokeLinejoin="round"
              />

              {/* Right-side cream page block */}
              <polygon
                points={`${rightSpineX},${pageTopY} ${farRightX},${farTopY} ${farRightX},${farBottomY} ${rightSpineX},${pageBottomY}`}
                fill={spec.pageFill}
                stroke={spec.stroke}
                strokeWidth={palette.outlineMode ? 1.05 : 0.75}
                strokeLinejoin="round"
              />

              {/* Fine ruled page-edge lines */}
              {[0.25, 0.5, 0.75].map((ratio) => {
                const ly1 = pageTopY + (pageBottomY - pageTopY) * ratio;
                const ly2 = farTopY + (farBottomY - farTopY) * ratio;
                return (
                  <line
                    key={`pl-${ratio}`}
                    x1={rightSpineX + 2}
                    y1={ly1}
                    x2={farRightX - 2}
                    y2={ly2}
                    stroke={spec.pageLine}
                    strokeWidth={0.75}
                  />
                );
              })}

              {/* Hardcover overhang lip along top & bottom of right page edge */}
              <line
                x1={rightSpineX}
                y1={topY + 1}
                x2={farRightX + 3}
                y2={topY - pageLiftY + 1}
                stroke={spec.stroke}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              <line
                x1={rightSpineX}
                y1={bottomY - 1}
                x2={farRightX + 3}
                y2={bottomY - pageLiftY - 1}
                stroke={spec.stroke}
                strokeWidth={2.2}
                strokeLinecap="round"
              />

              {/* Front Book Spine */}
              <rect
                x={baseX}
                y={topY}
                width={spineW}
                height={bookH}
                rx={7}
                fill={spec.spineFill}
                stroke={spec.stroke}
                strokeWidth={palette.outlineMode ? 1.25 : 0.9}
              />

              {/* Subtle clothbound decorative spine ribs */}
              <line
                x1={baseX + 13}
                y1={topY + 4}
                x2={baseX + 13}
                y2={bottomY - 4}
                stroke={spec.stroke}
                strokeWidth={0.75}
              />
              <line
                x1={rightSpineX - 11}
                y1={topY + 4}
                x2={rightSpineX - 11}
                y2={bottomY - 4}
                stroke={spec.stroke}
                strokeWidth={0.75}
              />

              {/* Spine Affirmation Text */}
              {spineLabel ? (
                <text
                  x={baseX + spineW / 2}
                  y={topY + bookH / 2 + 0.5}
                  fill={spec.textFill}
                  fontFamily={palette.displayFont}
                  fontSize={spineFontSize}
                  fontWeight={700}
                  letterSpacing={1.1}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {spineLabel}
                </text>
              ) : null}
            </g>
          );
        })}
    </g>
  );
}

/**
 * Poster 6: "PROGRESS over PERFECTION"
 */
function ProgressPerfectionPosterContent({
  copy,
  palette,
  centerX,
  innerW,
  artTop,
  artH,
}: {
  copy: PosterCopyData;
  palette: PosterThemePalette;
  centerX: number;
  innerW: number;
  artTop: number;
  artH: number;
}) {
  const maxW = innerW - 30;
  const topY = artTop + artH * 0.27;
  const midY = artTop + artH * 0.50;
  const botY = artTop + artH * 0.73;

  const middleText = copy.progressMiddle.trim();
  const middleSize = fitFontSize(middleText || 'over', maxW * 0.65, 76, 30, 0.04);

  return (
    <g>
      <MultiColorDisplayLine
        text={copy.progressTop}
        centerX={centerX}
        y={topY}
        maxWidth={maxW}
        maxFontSize={80}
        minFontSize={28}
        palette={palette}
        colorOffset={0}
        trackingRatio={0.05}
      />

      {middleText ? (
        <g>
          {palette.id === 'classic-navy' ? (
            <>
              <line
                x1={centerX - 155}
                y1={midY}
                x2={centerX - 80}
                y2={midY}
                stroke={palette.cornerAccent ?? '#A6864B'}
                strokeWidth={1}
              />
              <line
                x1={centerX + 80}
                y1={midY}
                x2={centerX + 155}
                y2={midY}
                stroke={palette.cornerAccent ?? '#A6864B'}
                strokeWidth={1}
              />
            </>
          ) : null}
          <text
            x={centerX}
            y={midY}
            fill={palette.scriptFill}
            fontFamily={palette.scriptFont}
            fontSize={middleSize}
            fontStyle="italic"
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {middleText}
          </text>
        </g>
      ) : null}

      <MultiColorDisplayLine
        text={copy.progressBottom}
        centerX={centerX}
        y={botY}
        maxWidth={maxW}
        maxFontSize={70}
        minFontSize={26}
        palette={palette}
        colorOffset={4}
        trackingRatio={0.05}
      />
    </g>
  );
}

export function PosterCanvas({
  enabledPosterIds,
  copy,
  attribution,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: PosterCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  // Conditional watermark rule: ONLY on Free themes when user does not have Pro access.
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const artTop = innerY + 20;
  const artBottom = innerY + innerH - 28;
  const artH = artBottom - artTop;
  const footerY = innerY + innerH - 11;

  const cleanAttribution = attribution.trim().slice(0, 48);
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <>
      {enabledPosterIds.map((posterId, pageIndex) => {
        const posterMeta = POSTER_META[posterId];

        return (
          <div
            key={`${paper.id}-${posterId}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${posterMeta.label} - Page ${pageIndex + 1} of ${enabledPosterIds.length}`}
            >
              {/* Full-bleed flat paper background */}
              <rect
                x={0}
                y={0}
                width={widthPt}
                height={heightPt}
                fill={palette.pageFill}
              />

              {/* Pure-vector archival book-page backdrop for Vintage Boho */}
              {palette.useBookPageBg ? (
                <ArchivalBookBackdrop
                  widthPt={widthPt}
                  heightPt={heightPt}
                  marginPt={marginPt}
                  inkColor={palette.bookPageInk}
                  ruleColor={palette.bookPageRule}
                />
              ) : null}

              {/* Safe margin minimalist border (for Ink Saver, Soft Morandi, Classic Navy) */}
              {palette.outerFrameStroke ? (
                <rect
                  x={innerX}
                  y={innerY}
                  width={innerW}
                  height={innerH}
                  fill="none"
                  stroke={palette.outerFrameStroke}
                  strokeWidth={palette.outerFrameWidth}
                />
              ) : null}

              {/* Classic Navy inner double rule */}
              {palette.innerFrameStroke ? (
                <rect
                  x={innerX + 5}
                  y={innerY + 5}
                  width={innerW - 10}
                  height={innerH - 10}
                  fill="none"
                  stroke={palette.innerFrameStroke}
                  strokeWidth={0.65}
                />
              ) : null}

              {/* Classic Navy subtle corner ticks */}
              {palette.cornerAccent ? (
                <g aria-hidden="true">
                  <rect
                    x={innerX + 2}
                    y={innerY + 2}
                    width={6}
                    height={6}
                    fill={palette.cornerAccent}
                  />
                  <rect
                    x={innerX + innerW - 8}
                    y={innerY + 2}
                    width={6}
                    height={6}
                    fill={palette.cornerAccent}
                  />
                  <rect
                    x={innerX + 2}
                    y={innerY + innerH - 8}
                    width={6}
                    height={6}
                    fill={palette.cornerAccent}
                  />
                  <rect
                    x={innerX + innerW - 8}
                    y={innerY + innerH - 8}
                    width={6}
                    height={6}
                    fill={palette.cornerAccent}
                  />
                </g>
              ) : null}

              {/* Poster Artwork Content */}
              {posterId === 'i-am' ? (
                <IAmPosterContent
                  copy={copy}
                  palette={palette}
                  centerX={centerX}
                  innerW={innerW}
                  artTop={artTop}
                  artH={artH}
                />
              ) : posterId === 'hard-things' ? (
                <HardThingsPosterContent
                  copy={copy}
                  palette={palette}
                  centerX={centerX}
                  innerW={innerW}
                  artTop={artTop}
                  artH={artH}
                />
              ) : posterId === 'growth-chart' ? (
                <GrowthChartPosterContent
                  copy={copy}
                  palette={palette}
                  centerX={centerX}
                  innerX={innerX}
                  innerW={innerW}
                  artTop={artTop}
                  artH={artH}
                />
              ) : posterId === 'mistakes-proof' ? (
                <MistakesProofPosterContent
                  copy={copy}
                  palette={palette}
                  centerX={centerX}
                  innerW={innerW}
                  artTop={artTop}
                  artH={artH}
                />
              ) : posterId === 'okay-books' ? (
                <OkayBooksPosterContent
                  copy={copy}
                  palette={palette}
                  centerX={centerX}
                  innerW={innerW}
                  artTop={artTop}
                  artH={artH}
                />
              ) : (
                <ProgressPerfectionPosterContent
                  copy={copy}
                  palette={palette}
                  centerX={centerX}
                  innerW={innerW}
                  artTop={artTop}
                  artH={artH}
                />
              )}

              {/* Optional User Attribution (Right-aligned to never collide with centered watermark) */}
              {cleanAttribution ? (
                <text
                  x={innerX + innerW - 14}
                  y={footerY}
                  fill={palette.mutedFill}
                  fontFamily={palette.metaFont}
                  fontSize={8.5}
                  fontWeight={400}
                  letterSpacing={0.6}
                  textAnchor="end"
                  dominantBaseline="alphabetic"
                >
                  {cleanAttribution}
                </text>
              ) : null}

              {/* Conditional Free Theme Centered Footer Watermark */}
              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={palette.bodyFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}
            </svg>
          </div>
        );
      })}
    </>
  );
}
