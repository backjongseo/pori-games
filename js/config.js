// ─────────────────────────────────────────────────────────────
//  그림과 소리를 바꾸는 곳
//  img/ 또는 sound/ 폴더에 파일을 넣고, 아래 경로만 바꾸면 됩니다.
//  지금 들어 있는 음악과 효과음은 이 게임을 위해 새로 만든 곡을 FluidR3 GM 음원(MIT 이용 조건)으로 연주한 것입니다.
// ─────────────────────────────────────────────────────────────
const CONFIG = {
  // 카드 그림
  images: {
    sky: 'img/sky.jpg', walk: 'img/walk.jpg', bridge: 'img/bridge.jpg', fish: 'img/fish.jpg',
    seungho: 'img/seungho.jpg', myeongja: 'img/myeongja.jpg', jongseo: 'img/jongseo.jpg', jongin: 'img/jongin.jpg',
    potato: 'img/potato.png', sweet: 'img/sweet.png', chicken: 'img/chicken.png', egg: 'img/egg.png', // 간식
  },

  // 배경음악 (mp3 또는 wav). 비워 두면('') 간단한 전자음 음악이 나옵니다.
  music: { title: 'sound/bgm-title.mp3', home: 'sound/bgm-home.mp3', sky: 'sound/bgm-sky.mp3', walk: 'sound/bgm-walk.mp3', bridge: 'sound/bgm-bridge.mp3', fish: 'sound/bgm-fish.mp3' },

  // 도입부가 끝난 뒤 되풀이할 구간(초). 다른 음악으로 바꾸면 그 줄을 지우세요. 줄이 없으면 처음부터 끝까지 되풀이합니다.
  loops: { title: [7.5, 67.5], home: [4.2857, 72.8571], sky: [3.75, 63.75], walk: [4, 68], bridge: [3.1169, 52.987], fish: [4.8, 62.4] },

  // 효과음 (mp3 또는 wav). 비워 두면('') 간단한 전자음이 나옵니다.
  sounds: {
    tap: 'sound/tap.mp3', count: 'sound/count.mp3', go: 'sound/go.mp3', jump: 'sound/jump.mp3', star: 'sound/star.mp3', coin: 'sound/coin.mp3',
    good: 'sound/good.mp3', bad: 'sound/bad.mp3', level: 'sound/level.mp3', finish: 'sound/finish.mp3', boost: 'sound/boost.mp3', warn: 'sound/warn.mp3',
    bite: 'sound/bite.mp3', bark: 'sound/bark.mp3', hop: 'sound/hop.mp3', hop2: 'sound/hop2.mp3', start: 'sound/start.mp3', turn: 'sound/turn.mp3', stomp: '', smash: '', zap: '', step: '', reel: '', splash: '',
  },
};
