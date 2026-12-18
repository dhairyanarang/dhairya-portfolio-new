// @ts-nocheck
// The approved Notch prototype logic, copied as is from ~/dev/Notch/design/mockup/Main.dc.html.
import { DCLogic } from "./dc"
export default class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      hover: false, pin: false, tab: 'home', mode: 'normal', closeMs: 400,
      playing: true, pos: 102, dur: 218, vol: 0.7, liked: false,
      plugged: false, charging: false, chargeMini: false,
      meeting: false, meetingTabs: false, muted: false, meetSecs: 724, holding: false, toast: false,
      copied: null, query: '',
      tp: 'empty', tpCount: 3, tpLine: 0, tpWord: 0, tpNote: 'listening', tpReview: false,
      fMode: 'focus', fLen: { focus: 25, break: 5 }, fTotal: 1500, fLeft: 1500, fRun: false, fDone: 1,
      shelf: this.defaultShelf(), sel: [], dragOver: false
    };
  }
  script() {
    return [
      'Most apps fight for your attention.',
      'The best ones wait for it.',
      "That's the idea behind my Mac's notch.",
      'It stays quiet until I need it,',
      'then it gets out of the way.',
      "Closed, it's just black.",
      'It blends into the hardware.',
      'Hover, and it opens with a spring.',
      'If you build tools for yourself,',
      'design the quiet moments first.'
    ];
  }
  defaultShelf() {
    return [
      { id: 1, name: 'Notch-spec.pdf', meta: 'PDF · 1.2 MB', kind: 'doc', bg: '#3A3A3C' },
      { id: 2, name: 'Closed-state.png', meta: 'PNG · 840 KB', kind: 'img', bg: '#1C3A5E' },
      { id: 3, name: 'Reel-cut-03.mov', meta: 'Movie · 48 MB', kind: 'vid', bg: '#2C2340' }
    ];
  }
  componentDidMount() {
    this.iv = setInterval(() => {
      const s = this.state, o = {};
      if (s.fRun) { if (s.fLeft <= 1) { o.fLeft = 0; o.fRun = false; if (s.fMode === 'focus') o.fDone = Math.min(4, s.fDone + 1); } else o.fLeft = s.fLeft - 1; }
      if (s.meeting) o.meetSecs = s.meetSecs + 1;
      if (s.playing) o.pos = s.pos >= s.dur ? 0 : s.pos + 1;
      this.setState(o);
    }, 1000);
  }
  componentWillUnmount() {
    clearInterval(this.iv);
    [this.t1, this.t2, this.ht, this.tt, this.ct, this.tpT, this.cdT, this.clT, this.lt].forEach((x) => clearTimeout(x));
  }
  mmss(n) { const m = Math.floor(n / 60), s = n % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  tpStep() {
    const s = this.state;
    if (s.tp !== 'reading') return;
    const lines = this.script();
    const n = lines[s.tpLine].split(' ').length;
    const said = 420 + n * (270 + Math.random() * 60);
    this.tpT = setTimeout(() => {
      const st = this.state;
      if (st.tp !== 'reading') return;
      if (st.tpLine >= lines.length - 1) { this.setState({ tp: 'done', hover: true }); return; }
      const l = st.tpLine + 1;
      const hold = l === 5 && !this.held && st.mode !== 'perm';
      if (hold) {
        this.held = true;
        this.setState({ tpNote: 'off' });
        this.tpT = setTimeout(() => { this.setState({ tpNote: 'listening', tpLine: l }); this.tpStep(); }, 2200);
        return;
      }
      this.setState({ tpLine: l, tpNote: 'listening' });
      this.tpStep();
    }, said);
  }
  tpBegin() {
    clearTimeout(this.tpT); clearTimeout(this.cdT);
    this.held = false;
    this.setState({ tp: 'countdown', tpCount: 3, tpLine: 0, tpNote: 'listening', tpReview: false });
    const tick = (n) => {
      this.cdT = setTimeout(() => {
        if (this.state.tp !== 'countdown') return;
        if (n > 1) { this.setState({ tpCount: n - 1 }); tick(n - 1); }
        else { this.setState({ tp: 'reading' }); this.tpT = setTimeout(() => this.tpStep(), 60); }
      }, 900);
    };
    tick(3);
  }
  renderVals() {
    const s = this.state;
    const set = (o) => this.setState(o);
    const empty = s.mode === 'empty', perm = s.mode === 'perm';
    const onStage = s.tp === 'countdown' || s.tp === 'reading' || s.tp === 'paused';
    const open = s.hover || s.pin || s.dragOver || onStage;

    let view = 'idle';
    if (onStage && !s.meeting) view = 'stage';
    else if (open && s.meeting && !s.meetingTabs) view = 'meetCard';
    else if (open) view = 'panel';
    else if (s.meeting) view = 'meet';
    else if (s.charging) view = 'charge';
    else if (s.toast) view = 'toast';
    else if (s.chargeMini) view = 'chargeMini';
    else if (s.fRun) view = 'focus';
    else if (s.playing && !empty) view = 'music';
    const geo = { idle: [200, 32, 10], music: [292, 32, 12], focus: [292, 32, 12], chargeMini: [292, 32, 12], toast: [320, 32, 12], meet: [336, 32, 14], charge: [440, 92, 28], panel: [640, 276, 26], stage: [640, 276, 26], meetCard: [460, 156, 28] }[view];
    const v = {}; v[view] = true;

    const keys = ['home', 'clip', 'tele', 'music', 'cal', 'focus', 'shelf'];
    const tb = {}, go = {}, tab = {};
    keys.forEach((k) => {
      const on = s.tab === k;
      tab[k] = on;
      tb[k] = { fg: on ? '#F5F5F7' : 'rgba(235,235,245,0.55)', bg: on ? 'rgba(255,255,255,0.14)' : 'transparent', pad: on ? 12 : 8 };
      go[k] = () => set({ tab: k });
    });

    const clipsAll = [
      { id: 1, kind: 'text', text: 'Closed 200×32, open 640×276, spring 0.34 / 0.88', app: 'Notes', ago: '2m' },
      { id: 2, kind: 'link', text: 'dhairya.work/notch', app: 'Chrome', ago: '9m' },
      { id: 3, kind: 'text', text: 'Can we move the design review to 5:20?', app: 'Slack', ago: '24m' },
      { id: 4, kind: 'image', text: 'Screenshot 2026-11-27 at 4.40 PM', app: 'Screenshot', ago: '31m' },
      { id: 5, kind: 'text', text: 'Hold to end. Release to cancel.', app: 'Figma', ago: '1h' },
      { id: 6, kind: 'text', text: 'SF Pro Rounded for every number', app: 'Notes', ago: '2h' }
    ];
    const q = s.query.trim().toLowerCase();
    const clips = empty ? [] : clipsAll
      .filter((c) => !q || c.text.toLowerCase().includes(q) || c.app.toLowerCase().includes(q))
      .map((c, ci) => ({
        ...c, isText: c.kind === 'text', isLink: c.kind === 'link', isImage: c.kind === 'image',
        copiedNow: s.copied === c.id, notCopied: s.copied !== c.id, d: (ci * 0.035).toFixed(3),
        copy: () => { clearTimeout(this.ct); set({ copied: c.id }); this.ct = setTimeout(() => this.setState({ copied: null }), 1400); }
      }));

    const lines = this.script();
    const removed = [
      ["Here's your script for a 45 second Reel:", 'chat'],
      ['**Hook:**', 'label'],
      ['[Look at the camera, short pause]', 'direction'],
      ['## Body', 'heading'],
      ['(Cut to screen recording)', 'direction'],
      ['**CTA:**', 'label']
    ];
    const rowOp = (d) => (d === 1 ? 0.8 : d === 2 ? 0.54 : d === 3 ? 0.38 : d >= 4 ? 0.25 : d === -1 ? 0.34 : d === -2 ? 0.2 : 0.1);
    const rows = lines.map((t, i) => {
      const d = i - s.tpLine;
      return {
        t, weight: d === 0 ? 600 : 500, scale: d === 0 ? 1.05 : 1, op: d === 0 ? 1 : rowOp(d),
        jump: () => { clearTimeout(this.tpT); set({ tpLine: i, tpNote: 'listening' }); if (this.state.tp === 'reading') this.tpT = setTimeout(() => this.tpStep(), 60); }
      };
    });
    const noteMap = perm
      ? { text: 'Steady pace · mic off', color: '#FFB340' }
      : s.tp === 'paused' ? { text: 'Paused', color: 'rgba(235,235,245,0.62)' }
      : s.tp === 'countdown' ? { text: 'Getting the mic ready', color: 'rgba(235,235,245,0.62)' }
      : s.tpNote === 'off' ? { text: 'Off script · holding', color: '#FFB340' }
      : { text: 'Listening', color: '#30D158' };

    const fFrac = s.fTotal ? s.fLeft / s.fTotal : 0;
    const fTint = s.fMode === 'focus' ? '#FF9F0A' : '#64D2FF';
    const setMode = (m) => () => { if (this.state.fRun) return; const len = this.state.fLen[m] * 60; set({ fMode: m, fTotal: len, fLeft: len }); };
    const adj = (d) => () => {
      const st = this.state; if (st.fRun) return;
      const lo = st.fMode === 'focus' ? 5 : 5, hi = st.fMode === 'focus' ? 90 : 30;
      const n = Math.max(lo, Math.min(hi, st.fLen[st.fMode] + d));
      set({ fLen: { ...st.fLen, [st.fMode]: n }, fTotal: n * 60, fLeft: n * 60 });
    };

    const shelf = empty ? [] : s.shelf;
    const files = shelf.map((f, fi) => {
      const sel = s.sel.includes(f.id);
      return {
        ...f, sel, ring: sel ? 2 : 0, sc: sel ? 0.96 : 1, d: (fi * 0.05).toFixed(2), isDoc: f.kind === 'doc', isImg: f.kind === 'img', isVid: f.kind === 'vid',
        toggle: () => { const cur = this.state.sel; set({ sel: cur.includes(f.id) ? cur.filter((x) => x !== f.id) : [...cur, f.id] }); },
        remove: (e) => { if (e && e.stopPropagation) e.stopPropagation(); set({ shelf: this.state.shelf.filter((x) => x.id !== f.id), sel: this.state.sel.filter((x) => x !== f.id) }); }
      };
    });
    const selN = s.sel.filter((id) => shelf.some((f) => f.id === id)).length;

    const modes = [['normal', 'Normal'], ['empty', 'Empty'], ['perm', 'Permission missing']].map(([k, label]) => ({
      label, bg: s.mode === k ? 'rgba(255,255,255,0.18)' : 'transparent', fg: s.mode === k ? '#F5F5F7' : 'rgba(235,235,245,0.62)',
      pick: () => set(k === 'normal' ? { mode: k, shelf: this.defaultShelf() } : k === 'empty' ? { mode: k, tp: 'empty' } : { mode: k })
    }));

    const titles = { home: 'Friday, 27 November', clip: 'Clipboard', tele: 'Teleprompter', music: 'Now Playing', cal: 'Calendar', focus: s.fMode === 'focus' ? 'Focus' : 'Break', shelf: 'Drop shelf' };
    const infos = {
      clip: empty ? 'On this Mac only' : clips.length + ' items · on this Mac',
      tele: s.tp === 'empty' ? 'No script' : s.tp === 'done' ? 'Take 1 done' : 'Reel script · 10 lines',
      cal: perm ? 'Not allowed' : empty ? 'Today · clear' : 'Today · 3 events',
      focus: s.fRun ? 'Running' : 'Ready',
      shelf: shelf.length ? shelf.length + ' files · 50 MB' : 'Empty'
    };

    const onPill = 'rgba(255,255,255,0.2)', offPill = 'rgba(255,255,255,0.08)';
    const barPick = (e) => { const r = e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };

    return {
      nw: geo[0], nh: geo[1], nr: geo[2], shadow: view === 'panel' || view === 'meetCard' || view === 'stage' ? 0.5 : 0, v,
      enter: () => { clearTimeout(this.lt); set({ hover: true }); },
      leave: () => { clearTimeout(this.ht); clearTimeout(this.lt); if (this.state.holding) set({ holding: false }); this.lt = setTimeout(() => this.setState({ hover: false, meetingTabs: false }), this.state.closeMs); },
      tb, go, tab, hTitle: titles[s.tab], hInfo: infos[s.tab] || '', hInfoShow: !tab.home && !tab.music,
      plugged: s.plugged, muted: s.muted, playing: s.playing, paused: !s.playing,
      playLabel: s.playing ? 'Pause' : 'Play',
      togglePlay: () => set({ playing: !this.state.playing }),
      battColor: s.plugged ? '#30D158' : '#F5F5F7',
      homeSub: perm || empty ? 'No more events today' : 'Design review in 24 min',

      calOk: s.mode === 'normal', calEmpty: empty, calPerm: perm, calShow: !perm,
      musicOk: !empty, musicEmpty: empty, musicFallback: perm, artSize: perm ? 112 : 132,
      artScale: s.playing ? 1 : 0.92,
      posText: this.mmss(s.pos), leftText: '−' + this.mmss(s.dur - s.pos), posPct: ((s.pos / s.dur) * 100).toFixed(1),
      seek: (e) => set({ pos: Math.round(barPick(e) * this.state.dur) }),
      volPct: Math.round(s.vol * 100), setVol: (e) => set({ vol: barPick(e) }),
      prev: () => set({ pos: 0 }), next: () => set({ pos: 0, playing: true }),
      liked: s.liked, likeFill: s.liked ? 'currentColor' : 'none', likeColor: s.liked ? '#FF375F' : 'rgba(235,235,245,0.62)',
      likeLabel: s.liked ? 'Remove like' : 'Like', toggleLike: () => set({ liked: !this.state.liked }),

      clips, clipHas: !empty, clipEmpty: empty, noMatch: !empty && clips.length === 0, query: s.query,
      onQuery: (e) => set({ query: e.target.value }),

      tpIsEmpty: s.tp === 'empty', tpIsCleaning: s.tp === 'cleaning', tpIsReady: s.tp === 'ready', tpIsDone: s.tp === 'done',
      tpIsCount: s.tp === 'countdown', tpOnScript: s.tp === 'reading' || s.tp === 'paused',
      tpIsReading: s.tp === 'reading', tpIsPaused: s.tp === 'paused', tpCanPause: s.tp !== 'countdown',
      countNums: [{ v: s.tpCount, k: s.tpCount }],
      tpPaste: () => { set({ tp: 'cleaning' }); clearTimeout(this.clT); this.clT = setTimeout(() => this.setState({ tp: 'ready' }), 1300); },
      tpReplace: () => set({ tp: 'empty', tpReview: false }),
      tpStart: () => this.tpBegin(),
      tpExit: () => { clearTimeout(this.tpT); clearTimeout(this.cdT); set({ tp: 'ready', tab: 'tele', hover: true }); },
      tpPause: () => {
        if (this.state.tp === 'reading') { clearTimeout(this.tpT); set({ tp: 'paused' }); }
        else if (this.state.tp === 'paused') { set({ tp: 'reading' }); this.tpT = setTimeout(() => this.tpStep(), 60); }
      },
      tpPauseLabel: s.tp === 'paused' ? 'Resume' : 'Pause',
      tpReview: s.tpReview, tpShowLines: !s.tpReview,
      tpReviewToggle: () => set({ tpReview: !this.state.tpReview }),
      reviewLabel: s.tpReview ? 'Back to script' : '6 removed',
      previewLines: lines.map((t, i) => ({ n: i + 1, t, d: (i * 0.03).toFixed(2) })),
      removedLines: removed.map(([t, why]) => ({ t, why })),
      tpHint: perm ? 'Microphone is off, so it scrolls at a steady pace. Allow it in Settings.' : 'It follows your voice. Nothing is recorded.',
      tpHintColor: perm ? '#FFB340' : 'rgba(235,235,245,0.62)',
      rows, tpY: Math.round(244 * 0.4 - 22 - s.tpLine * 44), bandY: Math.round(244 * 0.4 - 22), tpStageOp: s.tp === 'paused' ? 0.55 : 1,
      tpNoteText: noteMap.text, tpNoteColor: noteMap.color, tpDotAnim: s.tp === 'reading' && !perm && s.tpNote !== 'off' ? 'pulse 1.6s ease-in-out infinite' : 'none',

      focusText: this.mmss(s.fLeft), fTint, fPulse: s.fRun ? 1.04 : 1,
      focusSub: s.fRun ? (s.fMode === 'focus' ? 'Focusing' : 'On a break') : s.fLeft === s.fTotal ? 'Ready' : s.fLeft === 0 ? 'Done' : 'Paused',
      ringOff: (414.69 * (1 - fFrac)).toFixed(1), wingOff: (37.7 * (1 - fFrac)).toFixed(2),
      fm: {
        focusBg: s.fMode === 'focus' ? 'rgba(255,255,255,0.18)' : 'transparent', focusFg: s.fMode === 'focus' ? '#F5F5F7' : 'rgba(235,235,245,0.62)',
        breakBg: s.fMode === 'break' ? 'rgba(255,255,255,0.18)' : 'transparent', breakFg: s.fMode === 'break' ? '#F5F5F7' : 'rgba(235,235,245,0.62)'
      },
      setFocus: setMode('focus'), setBreak: setMode('break'), fLess: adj(-5), fMore: adj(5),
      fLenText: s.fLen[s.fMode] + ' min', fAdjOp: s.fRun ? 0.35 : 1,
      fRun: s.fRun, fStopped: !s.fRun,
      fBtn: s.fRun ? 'Pause' : s.fLeft < s.fTotal && s.fLeft > 0 ? 'Resume' : 'Start',
      fToggle: () => { const st = this.state; if (st.fLeft === 0) set({ fLeft: st.fTotal, fRun: true }); else set({ fRun: !st.fRun }); },
      fReset: () => set({ fLeft: this.state.fTotal, fRun: false }),
      sessDots: [0, 1, 2, 3].map((i) => ({ c: i < s.fDone ? '#FF9F0A' : i === s.fDone ? 'rgba(255,159,10,0.45)' : 'rgba(255,255,255,0.16)' })),
      sessNow: Math.min(4, s.fDone + 1),

      files, shelfDim: s.dragOver ? 0.25 : 1, shelfScale: s.dragOver ? 0.97 : 1, shelfHas: files.length > 0, shelfEmpty: files.length === 0, dragOver: s.dragOver,
      airLabel: selN ? 'AirDrop ' + selN : 'AirDrop all',
      shelfHint: selN ? selN + ' selected' : 'Click to select. Drag out to move.',
      clearShelf: () => set({ shelf: [], sel: [] }),
      dragSim: () => {
        const st = this.state;
        if (!st.dragOver) { set({ dragOver: true, tab: 'shelf' }); return; }
        const id = Date.now();
        set({ dragOver: false, hover: true, shelf: [...st.shelf, { id, name: 'Brief-v2.key', meta: 'Keynote · 6.1 MB', kind: 'doc', bg: '#3A3A3C' }] });
      },
      dragLabel: s.dragOver ? 'Drop the file' : 'Drag a file over the notch',

      meetTime: this.mmss(s.meetSecs),
      micBg: s.muted ? 'rgba(255,69,58,0.22)' : 'rgba(255,255,255,0.1)',
      micFg: s.muted ? '#FF6961' : '#F5F5F7',
      muteCardBg: s.muted ? 'rgba(255,69,58,0.18)' : 'rgba(255,255,255,0.1)',
      muteText: s.muted ? 'Unmute' : 'Mute',
      toggleMute: () => set({ muted: !this.state.muted }),
      showTabs: () => set({ meetingTabs: true }),
      holdW: s.holding ? 100 : 0, holdT: s.holding ? '1s linear' : '0.2s ease',
      holdFg: s.holding ? '#fff' : '#FF6961', holdText: s.holding ? 'Keep holding' : 'Hold to end',
      startHold: () => {
        set({ holding: true });
        clearTimeout(this.ht);
        this.ht = setTimeout(() => {
          this.setState({ holding: false, meeting: false, muted: false, hover: false, toast: true });
          clearTimeout(this.tt);
          this.tt = setTimeout(() => this.setState({ toast: false }), 1800);
        }, 1000);
      },
      cancelHold: () => { clearTimeout(this.ht); if (this.state.holding) set({ holding: false }); },

      plug: () => {
        clearTimeout(this.t1); clearTimeout(this.t2);
        if (this.state.plugged) { set({ plugged: false, charging: false, chargeMini: false }); return; }
        if (this.state.meeting) { set({ plugged: true }); return; }
        set({ plugged: true, charging: true, chargeMini: false });
        this.t1 = setTimeout(() => this.setState({ charging: false, chargeMini: true }), 2800);
        this.t2 = setTimeout(() => this.setState({ chargeMini: false }), 6000);
      },
      meetToggle: () => set(this.state.meeting ? { meeting: false, muted: false } : { meeting: true, meetSecs: 724, charging: false, toast: false }),
      pinToggle: () => set({ pin: !this.state.pin }),
      plugLabel: s.plugged ? 'Unplug charger' : 'Plug in charger',
      meetLabel: s.meeting ? 'Leave Meet call' : 'Start Meet call',
      musicLabel: s.playing ? 'Pause music' : 'Play music',
      pinLabel: s.pin ? 'Unpin panel' : 'Pin panel open',
      pill: { plug: s.plugged ? onPill : offPill, meet: s.meeting ? onPill : offPill, pin: s.pin ? onPill : offPill, drag: s.dragOver ? onPill : offPill },
      closeText: s.closeMs === 0 ? 'None' : s.closeMs + ' ms',
      cdLess: () => set({ closeMs: Math.max(0, this.state.closeMs - 100) }),
      cdMore: () => set({ closeMs: Math.min(1500, this.state.closeMs + 100) }),
      modes
    };
  }
}
