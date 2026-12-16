// The GRAFT branch on the skills screen (draft, 6 Dec 2026): team-up halves drawn as the graft crest, lit in
// halves, with the partners' heads beside it; twists as small side crests. skillsMenu.js calls these for any
// branch with `graft: true` (src/data/skills.js). Plan: notes/docs/skills-ch7-wave2.md, "The crest".
//
// A tip of the crest lights when its member has learnt their half (on their own page); the twine and the
// outline light when everyone in it has, and the team-up is ready to use in battle from TEAM. That moment the
// twine glints gold once; after, it shimmers slowly.

import { hasSkill } from '../characters/progress.js';
import { MEMBERS, memberSprites } from '../characters/party.js';
import { HERO_ANIMATIONS } from '../characters/hero.js';
import { TEAM_UPS, halfId } from '../data/teamUps.js';
import { crestSprite, GRAFT_GOLD } from '../data/art/graftCrest.js';

const CREST = 11;
// Whose half lights which tip, and whether a crest was fully lit last time it was drawn (for the one glint).
const wasLit = new Map();
const glintAt = new Map();

const pageOf = (branch) => branch.member ?? 'hero';
const teamOf = (skill) => skill.effect?.teamUp ?? skill.effect?.teamTwist ?? null;
// (7 Dec 2026) One shared star per team-up: learnt, every tip of the crest lights.
const learnt = (id) => (hasSkill(halfId('hero', id)) ? [...TEAM_UPS[id].members] : []);
const nameOf = (id) => (id === 'hero' ? 'the hero' : MEMBERS[id]?.name ?? id);

// Draws one GRAFT star's node at (x, y). `star` is { branch, skill, x, y, radius, learned, available, selected,
// time, index }. Return true if it drew the node (the menu then skips its own star), false to let the menu draw
// the ordinary one. The soul, the cost and the name under it are always drawn by the menu.
export function drawGraftStar(ctx, star) {
  const { branch, skill, x, y, learned, available, time, index } = star;
  const id = teamOf(skill);
  const team = TEAM_UPS[id];
  if (!team) return false;
  const twist = Boolean(skill.effect.teamTwist);
  const lit = learnt(id);
  const whole = lit.length === team.members.length;
  ctx.save();

  if (twist) {
    // A twist: a small crest of its own, dark until learnt.
    const size = CREST * 1.6;
    if (learned) {
      ctx.shadowColor = GRAFT_GOLD;
      ctx.shadowBlur = 8 + 3 * Math.sin(time * 2 + index);
    } else if (available) {
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 3 + index);
    }
    const sprite = crestSprite(team.members, { lit: learned ? team.members : [], twine: learned, dim: !learned && !available });
    ctx.drawImage(sprite, Math.round(x - size / 2), Math.round(y - size / 2), Math.round(size), Math.round(size));
    ctx.restore();
    return true;
  }

  // The glint, once, the moment the last half is learnt (not just on opening the screen).
  const key = `${branch.member ?? 'hero'}:${skill.id}`;
  if (whole && wasLit.get(key) === false) glintAt.set(key, time);
  wasLit.set(key, whole);

  const size = CREST * 2.2;
  // Its glow: gold and shimmering when whole, a soft pulse when you could learn it.
  if (whole) {
    ctx.shadowColor = GRAFT_GOLD;
    ctx.shadowBlur = 14 + 6 * Math.sin(time * 1.6 + index);
  } else if (learned) {
    ctx.shadowColor = branch.color;
    ctx.shadowBlur = 8;
  } else if (available) {
    ctx.shadowColor = GRAFT_GOLD;
    ctx.shadowBlur = 6 + 8 * (0.5 + 0.5 * Math.sin(time * 3 + index));
  }
  const sprite = crestSprite(team.members, { lit, twine: whole, dim: !learned && !available && !lit.length });
  ctx.drawImage(sprite, Math.round(x - size / 2), Math.round(y - size / 2), Math.round(size), Math.round(size));
  ctx.shadowBlur = 0;

  // A ring you could learn it from.
  if (available) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 3 + index);
    ctx.strokeStyle = GRAFT_GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, size / 2 + 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Fully lit: the slow shimmer up the twine, and the one bright glint.
  if (whole) {
    const glint = glintAt.get(key);
    const age = glint === undefined ? Infinity : time - glint;
    if (age < 0.9) {
      const k = age / 0.9;
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#fff2b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, size / 2 + 2 + k * 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    const sweep = (time * 0.5 + index * 0.37) % 2.2;
    if (sweep < 1) {
      ctx.globalAlpha = 0.55 * Math.sin(sweep * Math.PI);
      ctx.fillStyle = '#fff2b0';
      const gy = y + size / 2 - sweep * size;
      ctx.fillRect(Math.round(x - 3), Math.round(gy), 6, 2);
      ctx.globalAlpha = 1;
    }
  }

  // The partners' heads beside it (dim until they've learnt theirs): "with VES", "all three".
  const page = pageOf(branch);
  const partners = team.members.filter((m) => m !== page);
  let hx = x + size / 2 + 3;
  for (const m of partners) {
    const face = headSprite(m);
    if (!face) continue;
    ctx.globalAlpha = lit.includes(m) ? 1 : 0.4;
    const w = face.width;
    ctx.drawImage(face, 0, 0, w, 9, Math.round(hx), Math.round(y - 6), w, 9);
    hx += w - 2;
  }
  ctx.restore();
  return true;
}

// A member's battle sprite (its top is their face), as the battle draws them.
const faces = new Map();
function headSprite(id) {
  if (!faces.has(id)) faces.set(id, id === 'hero' ? HERO_ANIMATIONS.right?.[0] ?? null : memberSprites(id)?.right ?? null);
  return faces.get(id);
}

// The status line on the description panel for a GRAFT star ("Ves hasn't learnt hers yet."). `info` is
// { branch, skill, learned, blocker, status }, status being what the menu would show. Return a string to show
// instead, or null to keep the menu's.
export function graftStatus(info) {
  const { branch, skill, learned, blocker } = info;
  const id = skill.effect?.teamUp;
  if (!id || !TEAM_UPS[id]) return null;
  const team = TEAM_UPS[id];
  const page = pageOf(branch);
  void page;
  const missing = [];
  if (learned) {
    if (!missing.length) return 'Ready: TEAM, in battle.';
    return `Waiting on ${missing.map(nameOf).join(' and ')}.`;
  }
  if (!blocker && !missing.length) return `Press Z. Teaches ${team.members.length === 3 ? 'all three' : 'both'} of you.`;
  return null;
}
