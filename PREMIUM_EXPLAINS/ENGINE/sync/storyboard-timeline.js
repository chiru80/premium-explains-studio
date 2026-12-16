/**
 * Engine 3.0: Single-Source-of-Truth Storyboard Timeline Loader & Frame Resolver
 * Drives HyperFrames scenes, clause-level beats, camera presets, HUD, transitions, and branding
 * from one authoritative integer-frame timeline JSON (`storyboard-timeline.json`).
 */
import { clamp, subRange } from '../animation/easing-core.js';

export function resolveTimelineState(t, timeline) {
  const fps = timeline.fps || 30;
  const totalFrames = timeline.total_frames || Math.round((timeline.duration_sec || 90) * fps);
  const frame = clamp(Math.floor(t * fps + 1e-6), 0, Math.max(0, totalFrames - 1));
  const scenes = timeline.scenes || [];

  let sceneIdx = scenes.length - 1;
  for (let i = 0; i < scenes.length; i++) {
    if (frame >= scenes[i].start_frame && frame < scenes[i].end_frame) {
      sceneIdx = i;
      break;
    }
  }
  const scene = scenes[sceneIdx] || null;
  if (!scene) {
    return { frame, sceneIdx: -1, scene: null, sceneProgress: 0, beatIdx: -1, beat: null, beatProgress: 0 };
  }

  const sceneProgress = subRange(t, scene.start_time, scene.end_time);
  const beats = scene.beats || [];
  let beatIdx = Math.max(0, beats.length - 1);
  for (let i = 0; i < beats.length; i++) {
    if (frame >= beats[i].start_frame && frame < beats[i].end_frame) {
      beatIdx = i;
      break;
    }
  }
  const beat = beats[beatIdx] || null;
  const beatProgress = beat ? subRange(t, beat.start_time, beat.end_time) : sceneProgress;

  return {
    frame,
    sceneIdx,
    scene,
    sceneProgress,
    beatIdx,
    beat,
    beatProgress,
  };
}

export function buildHudItemsFromTimeline(timeline, { padStart = 0.16, padEnd = 0.16, shiftY = 14 } = {}) {
  const items = [];
  for (const sc of timeline.scenes || []) {
    const hud = sc.hud || {};
    if (!hud.hud_id || hud.enabled === false) continue;
    items.push({
      id: hud.hud_id,
      start: Number((sc.start_time + padStart).toFixed(3)),
      end: Number(Math.max(sc.start_time + padStart + 0.5, sc.end_time - padEnd).toFixed(3)),
      shiftY: hud.shiftY ?? shiftY,
    });
  }
  return items;
}

export function buildTransitionCutsFromTimeline(timeline) {
  const cuts = [];
  for (let i = 1; i < (timeline.scenes || []).length; i++) {
    const sc = timeline.scenes[i];
    const tr = sc.transition_in || {};
    cuts.push({
      time: sc.start_time,
      duration: tr.duration ?? 0.26,
      peak: tr.peak ?? 0.68,
      mode: tr.mode || 'obsidian',
      color: tr.color,
    });
  }
  return cuts;
}
