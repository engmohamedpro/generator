/* Attribute engine: pure functions, shared by the website and tools/generate.mjs. */
(function (root) {
  'use strict';

  const TECH = ['finishing','longShots','passing','vision','crossing','dribbling','firstTouch','heading','setPieces','penalties'];
  const DEF = ['marking','tackling','interceptions','positioning'];
  const MENTAL = ['offTheBall','decisions','composure','workRate','teamwork','aggression','leadership'];
  const PHYS = ['pace','acceleration','agility','stamina','strength','jumping'];
  const GKA = ['reflexes','handling','oneOnOnes','aerialCommand','gkPositioning','distribution','sweeping'];
  const OUTFIELD = [...TECH, ...DEF, ...MENTAL, ...PHYS];
  const ALL = [...OUTFIELD, ...GKA];
  const GROUPS = { Technical: TECH, Defending: DEF, Mental: MENTAL, Physical: PHYS, Goalkeeping: GKA };

  const POSITIONS = ['GK','RB','CB','LB','DM','CM','AM','RM','LM','RW','LW','ST'];
  const SOURCE_POS = {
    'Goalkeeper':'GK','Right-Back':'RB','Centre-Back':'CB','Sweeper':'CB','Defender':'CB','Left-Back':'LB',
    'Defensive Midfield':'DM','Central Midfield':'CM','Midfielder':'CM','Attacking Midfield':'AM',
    'Second Striker':'AM','Right Midfield':'RM','Left Midfield':'LM','Right Winger':'RW','Left Winger':'LW',
    'Centre-Forward':'ST','Striker':'ST'
  };

  /* Offsets from the player's overall, per position, in OUTFIELD order:
     fin lng pas vis cro dri 1st hea set pen | mar tck int pos | off dec com wrk tmw agg ldr | pac acc agi sta str jmp */
  const row = s => s.trim().split(/\s+/).map(Number);
  const P = {
    CB: row('-30 -26 -9 -14 -25 -18 -9 5 -32 -22   5 4 3 5   -24 1 -1 -2 1 1 -4   -5 -8 -12 -3 6 5'),
    FB: row('-22 -15 -4 -9 1 -4 -3 -11 -18 -20     -1 2 1 0   -9 -1 -4 5 2 -2 -8   4 4 1 6 -5 -5'),
    DM: row('-22 -10 1 -3 -15 -8 0 -6 -16 -17      2 4 4 3    -17 2 0 4 3 2 -2     -8 -7 -6 4 1 -2'),
    CM: row('-12 -5 4 2 -8 -1 3 -13 -8 -11         -10 -5 -3 -6  -5 2 0 3 3 -6 -4   -5 -3 0 4 -6 -9'),
    AM: row('-4 0 4 6 -3 4 5 -18 -2 -5             -30 -24 -20 -25  2 1 1 -4 -2 -14 -8  -2 1 4 -3 -13 -15'),
    WM: row('-9 -6 0 0 5 3 1 -17 -7 -11            -18 -13 -13 -16  -3 -2 -3 4 2 -9 -9  4 5 4 4 -11 -12'),
    WG: row('-2 -4 -4 -1 2 7 3 -18 -9 -8           -35 -29 -27 -31  2 -3 -1 -4 -5 -15 -13 8 9 8 -2 -13 -13'),
    ST: row('7 -3 -11 -9 -20 0 1 3 -17 3           -38 -33 -31 -32  7 -1 3 -4 -6 -4 -7  1 2 -1 -4 1 2')
  };
  const GROUP_OF = { CB:'CB', RB:'FB', LB:'FB', DM:'DM', CM:'CM', AM:'AM', RM:'WM', LM:'WM', RW:'WG', LW:'WG', ST:'ST' };

  /* Playing styles: [name, weight(height, isInverted), attribute deltas] */
  const tall = (h) => Math.max(0.1, 1 + (h - 183) / 5);
  const short = (h) => Math.max(0.1, 1 - (h - 180) / 6);
  const one = () => 1;
  const ROLES = {
    CB: [
      ['Stopper', tall, {tackling:2,marking:3,aggression:7,strength:4,heading:3,passing:-5,vision:-4,pace:-2}],
      ['Ball-Playing Defender', one, {passing:8,vision:8,firstTouch:6,composure:5,aggression:-4,heading:-2,longShots:3}],
      ['Cover Defender', short, {pace:8,acceleration:7,interceptions:4,positioning:2,strength:-4,aggression:-3,heading:-3}]],
    FB: [
      ['Wing-Back', one, {crossing:7,stamina:5,dribbling:4,pace:3,offTheBall:5,marking:-5,positioning:-4}],
      ['Defensive Full-Back', tall, {marking:6,tackling:4,positioning:5,strength:5,heading:5,crossing:-6,dribbling:-4,offTheBall:-5}],
      ['Inverted Full-Back', one, {passing:7,vision:6,decisions:4,firstTouch:4,interceptions:3,crossing:-5,pace:-2}]],
    DM: [
      ['Ball Winner', one, {tackling:5,aggression:8,workRate:5,stamina:3,vision:-6,passing:-3,composure:-2}],
      ['Anchor', tall, {positioning:6,interceptions:4,marking:5,strength:5,heading:5,offTheBall:-7,dribbling:-4,pace:-3}],
      ['Deep-Lying Playmaker', short, {passing:7,vision:8,composure:5,firstTouch:4,setPieces:6,longShots:3,aggression:-7,tackling:-4,strength:-3}]],
    CM: [
      ['Box-to-Box', tall, {stamina:7,workRate:6,tackling:5,strength:4,longShots:3,offTheBall:3,vision:-3}],
      ['Playmaker', short, {passing:6,vision:8,setPieces:7,firstTouch:4,tackling:-5,strength:-4,aggression:-4}],
      ['Mezzala', one, {dribbling:7,offTheBall:6,finishing:4,agility:4,crossing:3,marking:-5,positioning:-4}]],
    AM: [
      ['Advanced Playmaker', one, {vision:6,passing:5,setPieces:6,decisions:3,pace:-3,finishing:-4}],
      ['Shadow Striker', tall, {finishing:8,offTheBall:7,composure:3,heading:5,vision:-4,passing:-3}],
      ['Dribbling Ten', short, {dribbling:7,agility:6,acceleration:4,longShots:3,strength:-5,teamwork:-4}]],
    WM: [
      ['Wide Midfielder', one, {workRate:5,teamwork:4,tackling:3,crossing:2}],
      ['Wide Playmaker', short, {passing:6,vision:6,setPieces:5,pace:-5,acceleration:-3}],
      ['Touchline Runner', tall, {pace:6,acceleration:5,stamina:4,passing:-4,vision:-4}]],
    WG: [
      ['Traditional Winger', (h, inv) => inv ? 0.3 : 1.6, {crossing:9,pace:3,acceleration:2,finishing:-5,longShots:-3}],
      ['Inside Forward', (h, inv) => inv ? 1.8 : 0.5, {finishing:7,longShots:6,offTheBall:5,crossing:-7}],
      ['Dribbler', short, {dribbling:7,agility:6,firstTouch:3,vision:2,decisions:-4,workRate:-4,strength:-3}],
      ['Pressing Winger', one, {workRate:10,stamina:6,teamwork:6,tackling:9,dribbling:-4,vision:-3}]],
    ST: [
      ['Target Man', (h) => Math.max(0.02, (h - 183) / 4), {heading:9,strength:8,jumping:6,firstTouch:2,pace:-7,acceleration:-8,agility:-7,dribbling:-6}],
      ['Poacher', one, {finishing:5,offTheBall:6,composure:3,passing:-7,vision:-6,longShots:-5,workRate:-6}],
      ['Advanced Forward', short, {pace:7,acceleration:7,dribbling:4,heading:-5,strength:-4}],
      ['Complete Forward', one, {passing:5,firstTouch:4,heading:2,strength:2,longShots:3}],
      ['Pressing Forward', one, {workRate:12,stamina:8,aggression:8,tackling:12,teamwork:7,finishing:-4,composure:-3}],
      ['False Nine', short, {passing:9,vision:10,dribbling:5,firstTouch:4,heading:-8,strength:-5,jumping:-5}]]
  };
  const GK_ROLES = [
    ['Shot Stopper', one, {reflexes:5,oneOnOnes:2,distribution:-6,sweeping:-6}],
    ['Sweeper Keeper', short, {sweeping:8,distribution:7,oneOnOnes:3,handling:-2,aerialCommand:-3}],
    ['Commanding Keeper', (h) => Math.max(0.05, (h - 187) / 4), {aerialCommand:7,handling:4,leadership:6,sweeping:-3}],
    ['All-Round Keeper', one, {}]];

  const PROFILE_YEAR = 2026;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* Compresses the top end so 99 stays rare and stars still differ from each other. */
  const soft = (x, knee) => x <= knee ? x : knee + (99 - knee) * (1 - Math.exp(-(x - knee) / (99 - knee + 3)));

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function rng(seed) {            // mulberry32
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(list, r, h, inv) {
    const w = list.map(x => x[1](h, inv));
    let t = r() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < list.length; i++) { t -= w[i]; if (t <= 0) return list[i]; }
    return list[list.length - 1];
  }

  /* Market value (EUR thousands) to rating. Same low-band shape as a log2 curve. */
  function valueRating(valueK, eliteSlope) {
    const d = Math.log2(Math.max(valueK, 1) / 50000);
    return 84 + (d > 0 ? eliteSlope : 4) * d;
  }

  /* Market value prices in youth upside and discounts veterans. Remove both. */
  const AGE_CURVE = [[15,-6],[17,-5],[19,-3.5],[21,-2.2],[23,-1],[24,0],[27,0],[29,1],[30,2],[31,3],[32,4],[33,5.2],[34,6.4],[35,7.5],[36,8.5],[38,10],[40,11.5],[45,12]];
  function interp(curve, x) {
    if (x <= curve[0][0]) return curve[0][1];
    for (let i = 1; i < curve.length; i++) {
      if (x <= curve[i][0]) {
        const [a, b] = curve[i - 1], [c, d] = curve[i];
        return b + (d - b) * (x - a) / (c - a);
      }
    }
    return curve[curve.length - 1][1];
  }
  function ageCorrection(age, valueK) {
    const c = interp(AGE_CURVE, age);
    // A veteran who is still expensive keeps more of the bonus than a near-zero one.
    return c > 0 ? c * clamp(0.45 + 0.11 * Math.log10(Math.max(valueK, 1) / 25) * 2, 0.45, 1) : c;
  }

  const AGE_FX = {
    pace:     [[16,0],[19,2],[24,2],[28,0],[30,-3],[32,-6],[34,-9],[36,-13],[38,-17],[42,-23]],
    stamina:  [[16,-5],[19,-1],[23,1],[29,0],[31,-2],[33,-5],[35,-8],[38,-13],[42,-18]],
    strength: [[16,-9],[19,-5],[21,-2],[24,0],[30,1],[34,0],[38,-4],[42,-8]],
    mind:     [[16,-9],[19,-6],[21,-4],[23,-2],[26,0],[28,1],[30,2],[33,4],[42,6]]
  };
  const HEIGHT_FX = { jumping:0.3, heading:0.55, strength:0.6, pace:-0.15, acceleration:-0.35, agility:-0.55, dribbling:-0.2 };

  function defaultAlternates(pos, h, foot, r) {
    const out = [], maybe = (p, c) => { if (r() < c && out.length < 2) out.push(p); };
    const inverted = (pos === 'RW' && foot === 'left') || (pos === 'LW' && foot === 'right');
    switch (pos) {
      case 'CB': maybe('DM', .12); if (h < 188) maybe(foot === 'left' ? 'LB' : 'RB', .22); break;
      case 'RB': maybe('RM', .3); maybe('CB', h >= 184 ? .35 : .08); if (foot !== 'right') maybe('LB', .5); break;
      case 'LB': maybe('LM', .35); maybe('CB', h >= 184 ? .35 : .08); if (foot !== 'left') maybe('RB', .4); break;
      case 'DM': maybe('CM', .75); maybe('CB', h >= 184 ? .3 : .05); break;
      case 'CM': maybe('DM', .45); maybe('AM', .4); break;
      case 'AM': maybe('CM', .5); maybe(foot === 'left' ? 'RW' : 'LW', .35); maybe('ST', .12); break;
      case 'RM': maybe('RW', .6); maybe('RB', .25); maybe('LM', .2); break;
      case 'LM': maybe('LW', .6); maybe('LB', .25); maybe('RM', .2); break;
      case 'RW': maybe('LW', inverted ? .25 : .45); maybe('RM', .35); maybe('AM', inverted ? .3 : .1); maybe('ST', .15); break;
      case 'LW': maybe('RW', inverted ? .4 : .25); maybe('LM', .35); maybe('AM', .2); maybe('ST', .18); break;
      case 'ST': if (h < 185) { maybe(r() < .5 ? 'LW' : 'RW', .4); maybe('AM', .15); } break;
    }
    return out;
  }

  const HEIGHT_BY_POS = { GK:190, CB:188, RB:179, LB:179, DM:183, CM:180, AM:178, RM:177, LM:177, RW:177, LW:177, ST:184 };
  const FOOT_LEFT = { LB:.8, LM:.5, LW:.25, RW:.4, RB:.02, CB:.22, GK:.12, DM:.16, CM:.18, AM:.25, RM:.15, ST:.18 };

  const avg = (a, w) => Object.entries(w).reduce((s, [k, v]) => s + a[k] * v, 0);
  const CORE_W = {
    attack:  {finishing:.3, offTheBall:.2, dribbling:.2, longShots:.1, composure:.1, pace:.1},
    support: {passing:.3, vision:.25, firstTouch:.15, decisions:.1, teamwork:.1, crossing:.05, stamina:.05},
    defence: {tackling:.3, marking:.25, interceptions:.25, positioning:.2}
  };
  /* Typical attack/support/defence minus overall, so team totals keep a familiar scale. */
  const CORE_TARGET = {
    CB:[-13,-11,2], RB:[-7,-4,1], LB:[-7,-4,1], DM:[-7,2,1], CM:[-4,2,-2], AM:[3,1,-12],
    RM:[2,1,-8], LM:[2,1,-8], RW:[4,-1,-16], LW:[4,-1,-16], ST:[4,-2,-15]
  };
  const BASELINE = {};
  for (const pos in GROUP_OF) {
    const a = {};
    OUTFIELD.forEach((k, i) => a[k] = P[GROUP_OF[pos]][i]);
    BASELINE[pos] = [avg(a, CORE_W.attack), avg(a, CORE_W.support), avg(a, CORE_W.defence)];
  }

  /**
   * input: {id,name,club,nat,pos(source label or code),age,foot,height,valueK,photo}
   * opts:  {eliteSlope, profiles: Map(name -> [profile])}
   */
  function generate(input, opts) {
    opts = opts || {};
    const pos = SOURCE_POS[input.pos] || (POSITIONS.includes(input.pos) ? input.pos : 'CM');
    const r = rng(hash(String(input.id)));
    const noise = w => (r() + r() - 1) * w;
    const estimated = [];

    const fixed = input.fixed || null;      // icons arrive with their ratings already set
    let age = input.age;
    if (!age) { age = input.valueK ? 25 : 22; estimated.push('age'); }
    let height = input.height;
    if (!height || height < 150 || height > 215) { height = Math.round(HEIGHT_BY_POS[pos] + noise(7)); estimated.push('height'); }
    let foot = input.foot;
    const footRoll = r();
    if (!foot) { foot = footRoll < FOOT_LEFT[pos] ? 'left' : 'right'; estimated.push('foot'); }
    let valueK = input.valueK;
    if (!valueK) { valueK = input.fallbackValueK || 50; estimated.push('value'); }

    // Profile ages are written for the 2026 season; later seasons expect players to be that much older.
    const yearsOn = (parseInt(opts.season, 10) || PROFILE_YEAR) - PROFILE_YEAR;
    const profile = input.namesake ? null : findProfile(opts.profiles, input.name, age - yearsOn, pos, valueK);
    if (profile && profile.foot) foot = profile.foot;

    let overall = valueRating(valueK, opts.eliteSlope || 4.4) + ageCorrection(age, valueK) + noise(1.4);
    if (profile) overall += profile.ovr || 0;
    overall = fixed ? fixed.overall : Math.round(clamp(overall, 35, 97));

    const inverted = (pos === 'RW' && foot === 'left') || (pos === 'LW' && foot === 'right') ||
                     (pos === 'RM' && foot === 'left') || (pos === 'LM' && foot === 'right');
    let alternates = defaultAlternates(pos, height, foot, r);
    if (fixed) alternates = fixed.otherPos;
    else if (profile && profile.alt) alternates = profile.alt;
    else if (pos !== 'GK') estimated.push('otherPositions');

    const styles = pos === 'GK' ? GK_ROLES : ROLES[GROUP_OF[pos]];
    let style = pick(styles, r, height, inverted);
    if (fixed && fixed.role) style = styles.find(s => s[0] === fixed.role) || style;
    else if (profile && profile.role) style = styles.find(s => s[0] === profile.role) || [profile.role, one, {}];

    const dh = clamp(height - 181, -15, 17);
    const mind = interp(AGE_FX.mind, age), legs = interp(AGE_FX.pace, age);
    const a = {};
    const physBase = overall * 0.72 + 20;   // athleticism falls off more slowly than skill

    if (pos === 'GK') {
      const gkOff = {reflexes:3, handling:0, oneOnOnes:0, aerialCommand:-2, gkPositioning:1, distribution:-8, sweeping:-9};
      for (const k of GKA) a[k] = overall + gkOff[k] + noise(5);
      a.aerialCommand += (height - 190) * 0.7;
      a.reflexes += -(height - 190) * 0.2 + legs * 0.15;
      a.gkPositioning += mind * 0.8; a.handling += mind * 0.3; a.sweeping += legs * 0.4;
      for (const k of TECH) a[k] = 14 + (overall - 60) * 0.2 + noise(6);
      a.passing += 22 + (overall - 60) * 0.5; a.firstTouch += 18 + (overall - 60) * 0.5; a.vision += 16 + (overall - 60) * 0.4;
      for (const k of DEF) a[k] = 18 + (overall - 60) * 0.2 + noise(5);
      a.offTheBall = 12 + noise(5);
      for (const k of ['decisions','composure','teamwork']) a[k] = overall - 3 + mind + noise(6);
      a.workRate = overall - 20 + noise(8); a.aggression = 38 + noise(14); a.leadership = overall - 12 + mind * 2 + noise(8);
      a.pace = physBase - 24 + legs + noise(6); a.acceleration = physBase - 19 + legs + noise(6);
      a.agility = overall - 4 + legs * 0.4 - (height - 190) * 0.4 + noise(6);
      a.stamina = physBase - 30 + noise(6); a.strength = physBase - 8 + (height - 190) * 0.6 + noise(6);
      a.jumping = physBase - 5 + (height - 190) * 0.4 + legs * 0.3 + noise(6);
    } else {
      const g = GROUP_OF[pos];
      OUTFIELD.forEach((k, i) => {
        let off = P[g][i];
        // Playing other positions lends a little of their skill set.
        const alts = alternates.filter(p => GROUP_OF[p]);
        if (alts.length) {
          const other = alts.reduce((s, p) => s + P[GROUP_OF[p]][i], 0) / alts.length;
          if (other > off) off += (other - off) * 0.22;
        }
        const base = PHYS.includes(k) ? physBase : overall;
        a[k] = base + off + noise(PHYS.includes(k) ? 7 : 6);
      });
      for (const k in HEIGHT_FX) a[k] += HEIGHT_FX[k] * dh;
      a.pace += legs; a.acceleration += legs * 1.15; a.agility += legs * 0.7;
      a.stamina += interp(AGE_FX.stamina, age); a.strength += interp(AGE_FX.strength, age);
      a.jumping += legs * 0.3;
      for (const k of ['decisions','composure','positioning']) a[k] += mind;
      a.vision += mind * 0.5; a.teamwork += mind * 0.5; a.leadership += mind * 2 - 4 + noise(8);
      if (inverted) { a.longShots += 4; a.dribbling += 2; a.finishing += 3; a.crossing -= 4; }
      else if (['RW','LW','RM','LM','RB','LB'].includes(pos)) a.crossing += 3;
      if (foot === 'both') { a.passing += 2; a.firstTouch += 2; a.dribbling += 1; }
      if (foot === 'left') { a.setPieces += 2; if (pos === 'CB') a.passing += 2; }
      // One or two specialities and one weakness make squad-mates feel different.
      const pickAttr = () => OUTFIELD[Math.floor(r() * OUTFIELD.length)];
      a[pickAttr()] += 4 + r() * 4; a[pickAttr()] += 3 + r() * 3; a[pickAttr()] -= 4 + r() * 4;
      for (const k of GKA) a[k] = 6 + r() * 9;
    }

    const scale = profile ? 0.35 : 1;       // hand-written profiles replace most of the random style
    for (const k in style[2]) a[k] += style[2][k] * scale;
    if (profile && profile.d) for (const k in profile.d) a[k] += profile.d[k];
    const raw = Object.assign({}, a);       // pre-compression values drive the four team ratings
    if (fixed) {       // lean the detail towards the given team ratings
      if (pos === 'GK') for (const k of GKA) a[k] += (fixed.goalkeeping - overall) * 0.5;
      else ['attack','support','defence'].forEach((n, i) => {
        const gap = fixed[n] - (overall + CORE_TARGET[pos][i] + (avg(raw, CORE_W[n]) - overall - BASELINE[pos][i]) * 0.55);
        for (const k in CORE_W[n]) a[k] += clamp(gap, -14, 14) * 0.5;
      });
    }
    for (const k of ALL) a[k] = Math.round(clamp(soft(a[k], fixed ? 88 : 82), 1, 99));

    let weakFoot;
    const wf = r();
    if (profile && profile.wf) weakFoot = profile.wf;
    else if (foot === 'both') weakFoot = wf < .6 ? 5 : 4;
    else weakFoot = clamp(1 + (wf > .12) + (wf > .55) + (wf > .88) + (overall >= 82 && wf > .4), 1, 5);

    let attack, support, defence, goalkeeping;
    if (pos === 'GK') {
      goalkeeping = Math.round(a.reflexes * .28 + a.handling * .22 + a.oneOnOnes * .18 + a.gkPositioning * .22 + a.aerialCommand * .1);
      attack = Math.round(clamp(overall - 45, 1, 99));
      support = Math.round(clamp((a.distribution + a.passing) / 2 - 20, 1, 99));
      defence = Math.round(clamp((a.gkPositioning + a.aerialCommand + a.sweeping) / 3 - 5, 1, 99));
    } else {
      const core = ['attack','support','defence'].map((n, i) =>
        Math.round(clamp(soft(overall + CORE_TARGET[pos][i] + (avg(raw, CORE_W[n]) - overall - BASELINE[pos][i]) * 0.55, 88), 1, 99)));
      [attack, support, defence] = core;
      goalkeeping = Math.round((a.reflexes + a.handling + a.gkPositioning) / 3 * 1.7);
    }

    if (fixed) ({ attack, support, defence, goalkeeping } = fixed);

    return {
      id: input.id, name: input.name, club: input.club || '', clubId: input.clubId || 0, nat: input.nat || 'Unknown',
      photo: input.photo || null, pos, otherPos: alternates, age, height, foot, weakFoot,
      valueK: input.valueK || 0, overall, role: style[0], attack, support, defence, goalkeeping,
      attrs: a, estimated, profiled: !!profile
    };
  }

  /* Namesakes are common, so a profile also has to agree on age, keeper/outfield and a plausible value. */
  function findProfile(map, name, age, pos, valueK) {
    const list = map && map.get(name);
    if (!list) return null;
    const keeper = pos === 'GK';
    return list.find(p => Math.abs(p.age - age) <= 1 && GK_ROLES.some(r => r[0] === p.role) === keeper &&
      valueK >= (keeper ? 300 : 1000)) || null;
  }

  /* Turns the compact upload ({cols,pos,foot,nat,teams,players}) into generator inputs. */
  function readDataset(d) {
    if (!d || !Array.isArray(d.cols) || !Array.isArray(d.players)) throw new Error('This file is not in the expected players-teams format (missing "cols" or "players").');
    const c = {}; d.cols.forEach((n, i) => c[n] = i);
    for (const need of ['name','pos','valueK']) if (!(need in c)) throw new Error('Missing column: ' + need);
    const get = (row, n) => (n in c && row[c[n]] !== undefined) ? row[c[n]] : null;

    const teamValues = new Map();
    for (const row of d.players) {
      const t = get(row, 'team'), v = get(row, 'valueK');
      if (t != null && v) (teamValues.get(t) || teamValues.set(t, []).get(t)).push(v);
    }
    const median = new Map();
    for (const [t, v] of teamValues) { v.sort((x, y) => x - y); median.set(t, v[v.length >> 1]); }

    const byName = new Map();
    for (const row of d.players) {
      const n = get(row, 'name');
      (byName.get(n) || byName.set(n, []).get(n)).push(row);
    }
    const isKeeper = row => !!d.pos && d.pos[get(row, 'pos')] === 'Goalkeeper';
    const outranked = row => byName.get(get(row, 'name')).some(o => o !== row && isKeeper(o) === isKeeper(row) &&
      Math.abs((get(o, 'age') || 0) - (get(row, 'age') || 0)) <= 1 && (get(o, 'valueK') || 0) > (get(row, 'valueK') || 0));

    const used = new Set();
    return d.players.map(row => {
      const name = String(get(row, 'name') || '').trim();
      const t = get(row, 'team'), team = t != null && d.teams ? d.teams[t] : null;
      const photo = get(row, 'photo');
      const nat = get(row, 'nat'), foot = get(row, 'foot'), pos = get(row, 'pos');
      const fromPhoto = photo && /^(\d+)-/.exec(photo);
      // Transfermarkt id from the photo name; otherwise a stable id derived from the facts.
      let id = fromPhoto ? Number(fromPhoto[1]) : 1000000000 + hash([name, team && team[0], nat, pos, get(row, 'heightCm')].join('|')) % 900000000;
      while (used.has(id)) id++;
      used.add(id);
      return {
        id, name, photo, namesake: outranked(row), age: get(row, 'age'), height: get(row, 'heightCm'), valueK: get(row, 'valueK'),
        fallbackValueK: median.has(t) ? Math.max(10, Math.round(median.get(t) * 0.5)) : 50,
        club: team ? team[1] : '', clubId: team ? Number(team[0]) || 0 : 0,
        nat: nat != null && d.nat ? d.nat[nat] : '',
        foot: foot != null && d.foot ? d.foot[foot] : null,
        pos: pos != null && d.pos ? d.pos[pos] : 'Midfielder'
      };
    }).filter(p => p.name);
  }

  /* Reads the icons file: {seasons, positions, countries, cols, rows}. */
  function readIcons(d) {
    if (!d || !Array.isArray(d.cols) || !Array.isArray(d.rows)) throw new Error('This is not an icons file (missing "cols" or "rows").');
    const c = {}; d.cols.forEach((n, i) => c[n] = i);
    for (const need of ['id','name','ovr','pos','atk','sup','def','gk']) if (!(need in c)) throw new Error('Missing column: ' + need);
    return d.rows.map(r => {
      const nats = (r[c.nat] || []).map(i => d.countries[i]);
      const opt = n => n in c ? r[c[n]] : null;
      return {
        id: r[c.id], name: r[c.name], img: r[c.img], era: d.seasons[r[c.season]] || '', nats,
        nat: nats[0] || 'Unknown', pos: d.positions[r[c.pos]], age: 27, valueK: 0,
        height: opt('height'), foot: opt('foot'), born: opt('born'), worldCups: opt('worldCups'),
        fixed: { overall: r[c.ovr], otherPos: (r[c.otherPos] || []).map(i => d.positions[i]),
          attack: r[c.atk], support: r[c.sup], defence: r[c.def], goalkeeping: r[c.gk], role: opt('role') }
      };
    });
  }
  function generateIcon(input) {
    const p = generate(input, {});
    p.age = null; p.born = input.born; p.worldCups = input.worldCups; p.era = input.era; p.nats = input.nats; p.photo = input.img || null;
    p.estimated = p.estimated.filter(k => k === 'height' || k === 'foot');
    return p;
  }

  /* The icons file again, with one extra column per new field. Existing columns are unchanged. */
  function toIconsFile(players, source) {
    const byId = new Map(players.map(p => [p.id, p]));
    const idAt = source.cols.indexOf('id');
    const extra = ['height','foot','weakFoot','role', ...ALL].filter(k => !source.cols.includes(k));
    const { v, cols, rows, ...tables } = source;
    return { ...tables, cols: [...cols, ...extra], rows: rows.map(r => {
      const p = byId.get(r[idAt]);
      return [...r.map((v, i) => v === null && ['height','foot','role'].includes(source.cols[i]) ? p[source.cols[i]] : v), ...extra.map(k => k in p.attrs ? p.attrs[k] : p[k])];
    }) };
  }
  const ICON_CSV_HEAD = ['id','name','era','nationality','heightCm','foot','weakFoot','position','otherPositions','role','overall','attack','support','defence','goalkeeping', ...ALL, 'estimated', 'born', 'worldCups', 'imageUrl'];
  function toIconCSVLines(players) {
    return [ICON_CSV_HEAD.join(',') + '\n', ...players.map(p => [p.id, p.name, p.era, p.nats.join(' / '), p.height, p.foot, p.weakFoot,
      p.pos, p.otherPos.join(' '), p.role, p.overall, p.attack, p.support, p.defence, p.goalkeeping,
      ...ALL.map(k => p.attrs[k]), p.estimated.join(' '), p.born, (p.worldCups || []).join(' '), p.photo].map(csvCell).join(',') + '\n')];
  }

  /* Columnar game file: one array per field, including one per attribute. */
  function toColumnar(players, source, season) {
    const table = () => { const list = [], m = new Map(); return { list, of(k, v) { if (!m.has(k)) { m.set(k, list.length); list.push(v === undefined ? k : v); } return m.get(k); } }; };
    const positions = table(), countries = table(), clubs = table(), exts = table();
    const cols = ['id','name','img','ovr','potDelta','pos','otherPos','nat','atk','sup','def','gk','club','age','height','foot','weakFoot','role', ...ALL];
    const columns = cols.map(() => []);
    for (const p of players) {
      const m = p.photo && /^\d+-(\d+)\.(\w+)$/.exec(p.photo);
      const values = [
        p.id, p.name, m ? [Number(m[1]), exts.of(m[2])] : null, p.overall,
        0, // potential is not generated; the column stays at 0 so the file layout is complete
        positions.of(p.pos), p.otherPos.map(x => positions.of(x)), [countries.of(p.nat)],
        p.attack, p.support, p.defence, p.goalkeeping,
        p.club ? clubs.of(p.clubId + '|' + p.club, [String(p.clubId), p.club]) : null,
        p.age, p.height, p.foot, p.weakFoot, p.role, ...ALL.map(k => p.attrs[k])
      ];
      values.forEach((v, i) => columns[i].push(v));
    }
    return { season: String(parseInt(season, 10) || PROFILE_YEAR), imgBase: (source && source.photoBase) || '', positions: positions.list,
      countries: countries.list, exts: exts.list, clubs: clubs.list, cols, columns };
  }

  const CSV_HEAD = ['id','name','club','nationality','age','heightCm','foot','weakFoot','valueEUR','position','otherPositions','role','overall','attack','support','defence','goalkeeping', ...ALL, 'estimated'];
  function csvCell(v) {
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;   // stop spreadsheet formula injection
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCSVLines(players) {
    return [CSV_HEAD.join(',') + '\n', ...players.map(p => [p.id, p.name, p.club, p.nat, p.age, p.height, p.foot, p.weakFoot, p.valueK * 1000,
      p.pos, p.otherPos.join(' '), p.role, p.overall, p.attack, p.support, p.defence, p.goalkeeping,
      ...ALL.map(k => p.attrs[k]), p.estimated.join(' ')].map(csvCell).join(',') + '\n')];
  }

  const api = { readIcons, generateIcon, toIconsFile, toIconCSVLines, generate, readDataset, toColumnar, toCSVLines, valueRating, ALL, GKA, OUTFIELD, GROUPS, POSITIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
