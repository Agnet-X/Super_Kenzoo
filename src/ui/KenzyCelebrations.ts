import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, TEXTURE_KEYS } from '../game/Constants';
import { AudioManager } from '../systems/AudioManager';

export interface KenzyCelebrationConfig {
  levelId: number;
  toastBadge: string;
  toastHeadline: string;
  cardHeader: string;
  messageBody: string;
  nextHint: string;
  skyTop: number;
  skyBottom: number;
  cardBg: number;
  accentNum: number;
  accentHex: string;
  goldHex: string;
  particleTints: number[];
}

export const KENZY_CELEBRATIONS: Record<number, KenzyCelebrationConfig> = {
  1: {
    levelId: 1,
    toastBadge: 'إشعار رسالة ١ من ٥ لـ كنزي',
    toastHeadline: 'مبروك أول مستوى يا كنزي!',
    cardHeader: 'رسالة ١ / ٥ لـ كنزي',
    messageBody: 'حاجه علي القد يارب تعجبك',
    nextHint: 'العبي المستوي اللي جاي في رساله ليكي',
    skyTop: 0x0284c7,
    skyBottom: 0x34d399,
    cardBg: 0x0b2220,
    accentNum: 0x4ade80,
    accentHex: '#4ADE80',
    goldHex: '#FACC15',
    particleTints: [0x4ade80, 0xfacc15, 0xffffff, 0x38bdf8],
  },
  2: {
    levelId: 2,
    toastBadge: 'إشعار رسالة ٢ من ٥ لـ كنزي',
    toastHeadline: 'عاش يا كنزي!',
    cardHeader: 'رسالة ٢ / ٥ لـ كنزي',
    messageBody: 'اول مره عرفتك فكرتك متكبره\nبس لا والله طلعتي لطيفه',
    nextHint: 'كملي المستوي الي جاي في كمان رساله',
    skyTop: 0x2e1065,
    skyBottom: 0x7e22ce,
    cardBg: 0x1b1035,
    accentNum: 0xc084fc,
    accentHex: '#C084FC',
    goldHex: '#FDE047',
    particleTints: [0xc084fc, 0x4ade80, 0xfde047, 0xf472b6],
  },
  3: {
    levelId: 3,
    toastBadge: 'إشعار رسالة ٣ من ٥ لـ كنزي',
    toastHeadline: 'حقك عليا يا كنزي!',
    cardHeader: 'رسالة ٣ / ٥ لـ كنزي',
    messageBody:
      'زعلت لما اتخانقت معاكي بجد مكنش قصدي ازعلك يومها\nوالله حقك عليا لو لسه زعلانه مني من ساعتها',
    nextHint: 'كملي المستوي الي جاي في كمان رساله',
    skyTop: 0x9a3412,
    skyBottom: 0xf59e0b,
    cardBg: 0x26150a,
    accentNum: 0xfbbf24,
    accentHex: '#FBBF24',
    goldHex: '#FEF08A',
    particleTints: [0xfbbf24, 0xf97316, 0xfef08a, 0xffffff],
  },
  4: {
    levelId: 4,
    toastBadge: 'إشعار رسالة ٤ من ٥ لـ كنزي',
    toastHeadline: 'بجد ريسبيكت ليكي يا كنزي!',
    cardHeader: 'رسالة ٤ / ٥ لـ كنزي',
    messageBody:
      'مش هتصدقي انتي عليتي في نظري ازاي\nلما اعترفتلك وانتي رفضتي بكل زوق\nبجد حركه ريسبيكت فشخ',
    nextHint: 'كملي المستوي الي جاي في كمان اخر رساله',
    skyTop: 0x0c4a6e,
    skyBottom: 0x38bdf8,
    cardBg: 0x091d34,
    accentNum: 0x38bdf8,
    accentHex: '#38BDF8',
    goldHex: '#E0F2FE',
    particleTints: [0x38bdf8, 0xa5f3fc, 0xffffff, 0xfacc15],
  },
  5: {
    levelId: 5,
    toastBadge: 'الرسالة الأخيرة ٥ من ٥ لـ كنزي',
    toastHeadline: 'ألف مبروك يا أختي كنزي!',
    cardHeader: 'الرسالة الأخيرة ٥ / ٥ لـ كنزي',
    messageBody:
      'تصدقي بقا او لا بس خلاص بقيت بعتبر عندي اختين هاجر وكنزي\nوبجد نفسي تعتبريني اخوكي ومتزعليش مني لو بزن عليكي\nفي مواضيع تافه او ببعتلك كتير او برن عليكي كتير بجد علشان اتعودت عليكي\nشكراا ليكي علي كل وقفه وقفتيها معايا يارب اللعبه تعجبك',
    nextHint: 'ختمتي اللعبة كلها · شكراً يا كنزي',
    skyTop: 0x1e1b4b,
    skyBottom: 0x7f1d1d,
    cardBg: 0x190e26,
    accentNum: 0xfacc15,
    accentHex: '#FACC15',
    goldHex: '#FACC15',
    particleTints: [0xfacc15, 0xf87171, 0xc084fc, 0x4ade80, 0xffffff],
  },
};

export function getKenzyCelebration(levelId: number): KenzyCelebrationConfig {
  return KENZY_CELEBRATIONS[levelId] ?? KENZY_CELEBRATIONS[1];
}

export function showKenzyNotificationToast(
  scene: Phaser.Scene,
  levelId: number,
  yTarget = 46,
  autoHideMs?: number
): Phaser.GameObjects.Container {
  const cfg = getKenzyCelebration(levelId);
  const toast = scene.add.container(GAME_WIDTH / 2, -70);
  toast.setScrollFactor(0);
  toast.setDepth(140);

  const width = 560;
  const height = 66;

  const shadow = scene.add.graphics();
  shadow.fillStyle(0x020617, 0.55);
  shadow.fillRoundedRect(-width / 2 + 4, -height / 2 + 6, width, height, 18);

  const bg = scene.add.graphics();
  bg.fillStyle(cfg.cardBg, 0.96);
  bg.fillRoundedRect(-width / 2, -height / 2, width, height, 18);
  bg.lineStyle(2.5, cfg.accentNum, 0.95);
  bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 18);
  bg.lineStyle(1, 0xfacc15, 0.35);
  bg.strokeRoundedRect(-width / 2 + 4, -height / 2 + 4, width - 8, height - 8, 14);

  // Clean golden envelope icon instead of a medal badge
  const envBadge = scene.add.graphics();
  const envX = -width / 2 + 42;
  envBadge.fillStyle(0xfacc15, 1);
  envBadge.fillRoundedRect(envX - 18, -12, 36, 24, 5);
  envBadge.lineStyle(2, 0x0f172a, 1);
  envBadge.strokeRoundedRect(envX - 18, -12, 36, 24, 5);
  envBadge.beginPath();
  envBadge.moveTo(envX - 16, -10);
  envBadge.lineTo(envX, 3);
  envBadge.lineTo(envX + 16, -10);
  envBadge.strokePath();

  const labelTag = scene.add
    .text(width / 2 - 24, -14, cfg.toastBadge, {
      fontFamily: 'Cairo, Outfit, sans-serif',
      fontSize: '12px',
      fontStyle: '700',
      color: cfg.accentHex,
      rtl: true,
    })
    .setOrigin(1, 0.5);

  const headline = scene.add
    .text(width / 2 - 24, 12, cfg.toastHeadline, {
      fontFamily: 'Cairo, Outfit, sans-serif',
      fontSize: '21px',
      fontStyle: '900',
      color: '#FFFFFF',
      rtl: true,
    })
    .setOrigin(1, 0.5);

  const sparkle = scene.add
    .image(-width / 2 + 86, 0, TEXTURE_KEYS.PARTICLE_SPARKLE)
    .setScale(1.6)
    .setTint(cfg.accentNum);

  toast.add([shadow, bg, envBadge, sparkle, labelTag, headline]);

  scene.tweens.add({
    targets: toast,
    y: yTarget,
    duration: 540,
    ease: 'Back.easeOut',
  });

  scene.tweens.add({
    targets: sparkle,
    angle: 180,
    scale: 2.1,
    duration: 950,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
  });

  if (autoHideMs && autoHideMs > 0) {
    scene.time.delayedCall(autoHideMs, () => {
      if (!toast.scene) return;
      scene.tweens.add({
        targets: toast,
        y: -75,
        alpha: 0,
        duration: 320,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (toast.scene) toast.destroy(true);
        },
      });
    });
  }

  return toast;
}

export function openKenzyAllMessagesModal(
  scene: Phaser.Scene,
  onClose?: () => void
): { destroy: () => void } {
  let activeLevel = 1;

  const root = scene.add.container(0, 0);
  root.setScrollFactor(0);
  root.setDepth(200);

  // Dark backdrop blocker so underlying menu buttons cannot be clicked while open
  const backdrop = scene.add.rectangle(
    GAME_WIDTH / 2,
    GAME_HEIGHT / 2,
    GAME_WIDTH,
    GAME_HEIGHT,
    0x020617,
    0.84
  );
  backdrop.setInteractive();

  const cardW = 780;
  const cardH = 560;
  const cx = GAME_WIDTH / 2;
  const cy = GAME_HEIGHT / 2;

  const card = scene.add.container(cx, cy);
  const outerGlow = scene.add.graphics();
  const cardBg = scene.add.graphics();
  const letterBox = scene.add.graphics();

  const headerTitle = scene.add
    .text(0, -cardH / 2 + 34, 'كل الرسايل ليكي يا كنزي', {
      fontFamily: 'Cairo, Outfit, sans-serif',
      fontSize: '26px',
      fontStyle: '900',
      color: '#FACC15',
      rtl: true,
    })
    .setOrigin(0.5);

  // 5 Level Tabs (1..5)
  const tabY = -cardH / 2 + 88;
  const tabSpacing = 138;
  const tabs: {
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    label: Phaser.GameObjects.Text;
    levelId: number;
  }[] = [];

  const msgBadge = scene.add
    .text(0, -120, '', {
      fontFamily: 'Cairo, Outfit, sans-serif',
      fontSize: '22px',
      fontStyle: '900',
      color: '#FFFFFF',
      rtl: true,
    })
    .setOrigin(0.5);

  const bodyText = scene.add
    .text(0, 48, '', {
      fontFamily: 'Cairo, Outfit, sans-serif',
      fontSize: '22px',
      fontStyle: '700',
      color: '#F8FAFC',
      align: 'center',
      lineSpacing: 11,
      wordWrap: { width: cardW - 120, useAdvancedWrap: true },
      rtl: true,
    })
    .setOrigin(0.5);

  // Previous / Next / Close controls at bottom
  const navY = cardH / 2 - 46;

  const makeModalBtn = (
    bx: number,
    by: number,
    bw: number,
    bh: number,
    label: string,
    fill: number,
    hoverFill: number,
    textColor: string,
    onClick: () => void
  ) => {
    const btn = scene.add.container(bx, by);
    const bg = scene.add.graphics();
    const draw = (c: number) => {
      bg.clear();
      bg.fillStyle(c, 1);
      bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
      bg.lineStyle(2, 0x0f172a, 1);
      bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
    };
    draw(fill);
    const txt = scene.add
      .text(0, 0, label, {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '16px',
        fontStyle: '800',
        color: textColor,
        rtl: true,
      })
      .setOrigin(0.5);
    const zone = scene.add.zone(0, 0, bw, bh).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(hoverFill));
    zone.on('pointerout', () => draw(fill));
    zone.on('pointerup', () => {
      AudioManager.unlock();
      onClick();
    });
    btn.add([bg, txt, zone]);
    return btn;
  };

  const renderLevel = (levelId: number, playChime: boolean) => {
    activeLevel = levelId;
    const cfg = getKenzyCelebration(levelId);

    outerGlow.clear();
    outerGlow.fillStyle(cfg.accentNum, 0.22);
    outerGlow.fillRoundedRect(-cardW / 2 - 8, -cardH / 2 - 8, cardW + 16, cardH + 16, 28);

    cardBg.clear();
    cardBg.fillStyle(cfg.cardBg, 0.98);
    cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 22);
    cardBg.lineStyle(3.5, cfg.accentNum, 1);
    cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 22);

    letterBox.clear();
    letterBox.fillStyle(0x0f172a, 0.85);
    letterBox.fillRoundedRect(-cardW / 2 + 34, -84, cardW - 68, 266, 18);
    letterBox.lineStyle(2, cfg.accentNum, 0.55);
    letterBox.strokeRoundedRect(-cardW / 2 + 34, -84, cardW - 68, 266, 18);

    msgBadge.setText(`${cfg.cardHeader}  ·  ${cfg.toastHeadline}`);
    msgBadge.setColor(cfg.goldHex);
    bodyText.setText(cfg.messageBody);
    bodyText.setFontSize(levelId === 5 ? '19px' : '22px');

    for (const tab of tabs) {
      const tCfg = getKenzyCelebration(tab.levelId);
      const selected = tab.levelId === activeLevel;
      tab.bg.clear();
      tab.bg.fillStyle(selected ? tCfg.accentNum : 0x1e293b, 1);
      tab.bg.fillRoundedRect(-60, -19, 120, 38, 10);
      tab.bg.lineStyle(2, selected ? 0xffffff : tCfg.accentNum, selected ? 1 : 0.65);
      tab.bg.strokeRoundedRect(-60, -19, 120, 38, 10);
      tab.label.setColor(selected ? '#0F172A' : '#F8FAFC');
    }

    if (playChime) {
      AudioManager.playKenzyChime(levelId);
    }
  };

  const tabTitles = ['مستوى ١', 'مستوى ٢', 'مستوى ٣', 'مستوى ٤', 'مستوى ٥'];
  for (let i = 1; i <= 5; i++) {
    const tx = (i - 3) * tabSpacing;
    const container = scene.add.container(tx, tabY);
    const bg = scene.add.graphics();
    const label = scene.add
      .text(0, 0, tabTitles[i - 1], {
        fontFamily: 'Cairo, Outfit, sans-serif',
        fontSize: '15px',
        fontStyle: '800',
        color: '#F8FAFC',
        rtl: true,
      })
      .setOrigin(0.5);
    const zone = scene.add.zone(0, 0, 120, 38).setInteractive({ useHandCursor: true });
    const targetLevel = i;
    zone.on('pointerup', () => {
      AudioManager.unlock();
      renderLevel(targetLevel, true);
    });
    container.add([bg, label, zone]);
    tabs.push({ container, bg, label, levelId: i });
  }

  let destroyed = false;
  const close = () => {
    if (destroyed) return;
    destroyed = true;
    scene.input?.keyboard?.off('keydown', onModalKey);
    if (root.scene) root.destroy(true);
    onClose?.();
  };

  const prevBtn = makeModalBtn(-230, navY, 175, 44, 'الرسالة السابقة', 0x334155, 0x475569, '#F8FAFC', () => {
    const prev = activeLevel > 1 ? activeLevel - 1 : 5;
    renderLevel(prev, true);
  });

  const closeBtn = makeModalBtn(0, navY, 175, 44, 'إغلاق واللعب ✕', 0xef4444, 0xf87171, '#FFFFFF', () => {
    AudioManager.playMenuClick();
    close();
  });

  const nextBtn = makeModalBtn(230, navY, 175, 44, 'الرسالة التالية', 0xfacc15, 0xfde047, '#0F172A', () => {
    const next = activeLevel < 5 ? activeLevel + 1 : 1;
    renderLevel(next, true);
  });

  const cornerClose = makeModalBtn(cardW / 2 - 34, -cardH / 2 + 32, 38, 38, '✕', 0x334155, 0xef4444, '#FFFFFF', () => {
    AudioManager.playMenuClick();
    close();
  });

  card.add([
    outerGlow,
    cardBg,
    headerTitle,
    ...tabs.map((t) => t.container),
    msgBadge,
    letterBox,
    bodyText,
    prevBtn,
    closeBtn,
    nextBtn,
    cornerClose,
  ]);

  root.add([backdrop, card]);

  renderLevel(1, true);

  card.setScale(0.88);
  card.setAlpha(0);
  scene.tweens.add({
    targets: card,
    scale: 1,
    alpha: 1,
    duration: 280,
    ease: 'Back.easeOut',
  });

  const onModalKey = (event: KeyboardEvent) => {
    if (event.code === 'Escape') {
      close();
    } else if (event.code === 'ArrowRight') {
      renderLevel(activeLevel < 5 ? activeLevel + 1 : 1, true);
    } else if (event.code === 'ArrowLeft') {
      renderLevel(activeLevel > 1 ? activeLevel - 1 : 5, true);
    }
  };
  scene.input.keyboard?.on('keydown', onModalKey);

  return { destroy: close };
}
