const THEMES = [
  {
    id: 'default',
    name: 'Default (game)'
  },
  {
    id: 'w-ocean',
    name: 'Ocean',
    bg: 'waves',
    wave: '#38bdf8',
    amplitude: 1.8,
    swell: 25,
    lightAngle: 150,
    speed: 0.5,
    dots: [
      '#1e3a8a',
      '#38bdf8',
      '#e0f2fe'
    ],
    accent: '#38bdf8',
    glass: '10,18,32'
  },
  {
    id: 'w-dune',
    name: 'Dune',
    bg: 'waves',
    wave: '#fb923c',
    amplitude: 3.2,
    swell: 40,
    lightAngle: 60,
    speed: 0.2,
    dots: [
      '#7c2d12',
      '#fb923c',
      '#fde68a'
    ],
    accent: '#fb923c',
    glass: '28,16,10'
  },
  {
    id: 'w-dusk',
    name: 'Dusk',
    bg: 'waves',
    wave: '#a855f7',
    amplitude: 2.4,
    swell: 32,
    lightAngle: 120,
    speed: 0.3,
    dots: [
      '#6d28d9',
      '#e879f9',
      '#fbcfe8'
    ],
    accent: '#c084fc',
    glass: '20,12,32'
  },
  {
    id: 'w-silk',
    name: 'Silk',
    bg: 'waves',
    wave: '#d4d4d8',
    amplitude: 2,
    swell: 30,
    lightAngle: 135,
    speed: 0.25,
    dots: [
      '#3f3f46',
      '#a1a1aa',
      '#fafafa'
    ],
    accent: '#e4e4e7',
    glass: '18,18,20'
  },
  {
    id: 'w-aurora',
    name: 'Aurora',
    bg: 'waves',
    wave: '#34d399',
    amplitude: 2.6,
    swell: 38,
    lightAngle: 170,
    speed: 0.35,
    dots: [
      '#065f46',
      '#34d399',
      '#a7f3d0'
    ],
    accent: '#34d399',
    glass: '8,24,20'
  },
  {
    id: 'f-white',
    name: 'Flux Lines',
    bg: 'flux',
    colors: ['#ffffff'],
    speed: 0.5,
    scale: 1.6,
    glow: 2,
    dots: [
      '#3f3f46',
      '#ffffff',
      '#e4e4e7'
    ],
    accent: '#e4e4e7',
    glass: '16,14,22'
  },
  {
    id: 'f-neon',
    name: 'Flux Neon',
    bg: 'flux',
    colors: [
      '#22d3ee',
      '#a855f7',
      '#f472b6'
    ],
    speed: 0.45,
    scale: 1.5,
    glow: 2.2,
    dots: [
      '#22d3ee',
      '#a855f7',
      '#f472b6'
    ],
    accent: '#c084fc',
    glass: '16,10,28'
  },
  {
    id: 'g-violet',
    name: 'Ghost Fibers',
    bg: 'fibers',
    glowColor: '#8b5cf6',
    speed: 0.5,
    dots: [
      '#4c1d95',
      '#8b5cf6',
      '#ddd6fe'
    ],
    accent: '#a78bfa',
    glass: '14,10,26'
  },
  {
    id: 'g-rose',
    name: 'Ghost Rose',
    bg: 'fibers',
    glowColor: '#f43f5e',
    secondaryColor: '#f59e0b',
    speed: 0.45,
    dots: [
      '#881337',
      '#f43f5e',
      '#fde68a'
    ],
    accent: '#fb7185',
    glass: '26,8,14'
  },
  {
    id: 's-snow',
    name: 'Snowfall',
    bg: 'snow',
    snowColor: '#ffffff',
    variant: 'snowflake',
    fall: 0.2,
    wind: 0.1,
    density: 0.5,
    skyTop: '#0b1020',
    skyBottom: '#020308',
    dots: [
      '#0b1020',
      '#ffffff',
      '#020308'
    ],
    accent: '#e0f2fe',
    glass: '12,16,28'
  },
  {
    id: 's-night',
    name: 'Night Snow',
    bg: 'snow',
    snowColor: '#bfdbfe',
    variant: 'round',
    fall: 0.15,
    wind: -0.08,
    density: 0.4,
    skyTop: '#10213f',
    skyBottom: '#03060d',
    dots: [
      '#10213f',
      '#bfdbfe',
      '#03060d'
    ],
    accent: '#93c5fd',
    glass: '8,16,34'
  },
  {
    id: 'mono',
    name: 'Mono Dark',
    panelA: '#2b2b2b',
    panelB: '#0e0e0e',
    accent: '#d0d0d0',
    button: '#555555',
    buttonHover: '#484848',
    buttonActive: '#3a3a3a',
    track: '#111111',
    text: '#e6e6e6'
  }
];
function glassCss(t) {
  const g = t.glass, a = t.accent;
  return `
#overlay > canvas:not(.themes-bg){display:none !important}
#overlay{isolation:isolate}
.fade-box,.swal2-popup,.replay-list-header{background:rgba(${ g },.42) !important;
  backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);
  border:1px solid rgba(255,255,255,.09);border-radius:14px !important;
  box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.07) !important}
#overlay input,#overlay select{background:rgba(0,0,0,.28) !important;border:1px solid rgba(255,255,255,.08) !important;border-radius:8px !important}
.btn,#play-button,#spec-button{background:${ a }33 !important;border:1px solid ${ a }66 !important;border-radius:8px !important;
  color:#fff !important;backdrop-filter:blur(6px)}
.btn:hover,#play-button:hover,#spec-button:hover{background:${ a }55 !important}
.btn:active,#play-button:active,#spec-button:active{background:${ a }77 !important}
#play-button:disabled,#spec-button:disabled{background:rgba(255,255,255,.06) !important;border-color:rgba(255,255,255,.08) !important;color:#aaa !important}
.swal2-styled.swal2-confirm{background-color:${ a } !important}
.slider{background:rgba(0,0,0,.35) !important;border-color:${ a } !important}
.pretty.p-switch .state:before{background:rgba(0,0,0,.35) !important}
.pretty.p-switch input:checked~.state:before{border-color:${ a } !important}
.pretty.p-switch input:checked~.state label:after{background-color:${ a } !important}
.pretty.p-switch.p-slim input:checked~.state.p-primary:before{background-color:${ a } !important;border-color:${ a } !important}
.selected{box-shadow:0 0 4px 1px ${ a } !important}
.warning{color:${ a } !important}
${ listCss(a, 'rgba(255,255,255,.07)', 'rgba(0,0,0,.35)') }`;
}
function listCss(a, hover, active) {
  return `
#main-container > .fade-box,.fade-box{outline:none !important}
#main-container .server-list-item{background:transparent !important;border-color:rgba(255,255,255,.06) !important}
#main-container .server-list-item:hover{background:${ hover } !important}
#main-container .server-list-item.active,#main-container .server-list-item.active:hover{background:${ active } !important;box-shadow:inset 3px 0 0 ${ a } !important}
#main-container .open-lobbies{background:rgba(255,255,255,.05) !important}
#main-container .open-lobbies:hover{background:${ hover } !important}
#main-container .tabs{background:rgba(0,0,0,.22) !important;border-color:rgba(255,255,255,.06) !important}
#main-container .tab{border-color:rgba(255,255,255,.06) !important}
#main-container .tab.active{background:${ active } !important;box-shadow:inset 0 -2px 0 ${ a } !important}
#main-container .section{border-color:rgba(255,255,255,.08) !important}
#main-container .section > .header{background:rgba(0,0,0,.3) !important;border-color:rgba(255,255,255,.08) !important}
#main-container .button{background-color:rgba(0,0,0,.3) !important;border-color:rgba(255,255,255,.14) !important}
#main-container .button:not(:disabled):hover{background-color:${ a }33 !important}
`;
}
function themeCss(t) {
  if (t && t.bg)
    return glassCss(t);
  if (!t || !t.panelA)
    return '';
  return `
.fade-box,.swal2-popup,.replay-list-header{background:linear-gradient(to right bottom,${ t.panelA },${ t.panelB }) !important}
body{color:${ t.text } !important}
.btn,#play-button,#spec-button{background:${ t.button } !important}
.btn:hover,#play-button:hover,#spec-button:hover{background:${ t.buttonHover } !important}
.btn:active,#play-button:active,#spec-button:active{background:${ t.buttonActive } !important}
#play-button:disabled,#spec-button:disabled{background:${ t.buttonActive } !important;opacity:.6}
.selected{box-shadow:0 0 3px 1px ${ t.accent } !important}
.swal2-styled.swal2-confirm{background-color:${ t.accent } !important}
.slider{background:${ t.track } !important;border-color:${ t.accent } !important}
.slider::-webkit-slider-thumb{background:${ t.accent } !important}
.pretty.p-switch .state:before{background:${ t.track } !important}
.pretty.p-switch input:checked~.state:before{border-color:${ t.accent } !important}
.pretty.p-switch input:checked~.state label:after{background-color:${ t.accent } !important}
.pretty.p-switch.p-slim input:checked~.state.p-primary:before{background-color:${ t.accent } !important;border-color:${ t.accent } !important}
.warning{color:${ t.accent } !important}
${ listCss(t.accent, 'rgba(255,255,255,.06)', 'rgba(0,0,0,.4)') }`;
}
