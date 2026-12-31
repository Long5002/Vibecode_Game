import { AsianGoal, GameMode, HouseInfo, PocketItem, SavedProgress, SlipperItem } from './types';

export const EASTER_EGG_TITLE =
  'Thanh Hóa mảnh đất anh hùng, 12 đôi dép mất cùng một đêm';

export const STORAGE_KEY = 'dao_chich_dai_hiep_progress_v1';

export const GOALS_18: number[] = [6, 9, 12];
export const GOALS_36: number[] = [9, 12, 18];
export const GOALS_ASIAN: AsianGoal[] = [
  { pick: 3, slippers: 6, label: '3 / 6' },
  { pick: 6, slippers: 12, label: '6 / 12' },
  { pick: 9, slippers: 18, label: '9 / 18' },
];

export const MODE_META: Record<
  GameMode,
  {
    code: string;
    name: string;
    tagline: string;
    summary: string;
    mapLabel: string;
  }
> = {
  '18': {
    code: '18',
    name: 'Móc Túi',
    tagline: 'Phố đi bộ đêm đông đúc',
    summary: 'Mô phỏng thao tác 2 ngón kẹp giữ vào túi đang sáng, né ánh camera, ổ gà và xe máy lao ngang.',
    mapLabel: 'Đường phố đêm',
  },
  '36': {
    code: '36',
    name: 'Trộm Dép',
    tagline: 'Xóm ngõ 36 mái nhà',
    summary: 'Luồn lách qua 36 ngôi nhà Việt Nam để gom dép tổ ong, sneaker. Coi chừng chó giữ nhà và đèn cảm biến.',
    mapLabel: 'Lưới 6 × 6',
  },
  ASIAN: {
    code: 'ASIAN',
    name: 'Tổng Hợp',
    tagline: 'Con đường giữa hai dãy nhà',
    summary: 'Kết hợp cả móc túi ở con đường giữa lẫn trộm dép ở hai dãy nhà hai bên trên cùng thanh cảnh giác.',
    mapLabel: 'Lưới 5 × 5',
  },
};

const ROOF_TONES = ['#3B2838', '#2E3548', '#4A2E2B', '#283B3A', '#3D352E', '#332C44'];

export const VIETNAMESE_HOUSES: HouseInfo[] = [
  { id: 0, name: 'Hẻm Hoa Giấy', roofTone: ROOF_TONES[0], hasLantern: true, subtitle: 'Giàn hoa rũ trước hiên' },
  { id: 1, name: 'Nhà Cô Ba Tạp Hóa', roofTone: ROOF_TONES[1], hasLantern: true, subtitle: 'Mùi mì gói thoảng nhẹ' },
  { id: 2, name: 'Quán Trà Đá Đầu Ngõ', roofTone: ROOF_TONES[2], hasLantern: false, subtitle: 'Ghế nhựa xếp chồng cao' },
  { id: 3, name: 'Tiệm Cắt Tóc Gió Lùa', roofTone: ROOF_TONES[3], hasLantern: true, subtitle: 'Gương cũ mờ ánh đèn' },
  { id: 4, name: 'Nhà Bác Tổ Trưởng', roofTone: ROOF_TONES[4], hasLantern: false, subtitle: 'Đèn hiên sáng canh khuya' },
  { id: 5, name: 'Sân Phơi Đêm Trăng', roofTone: ROOF_TONES[5], hasLantern: false, subtitle: 'Áo trắng bay phất phơ' },

  { id: 6, name: 'Ngõ Đèn Lồng Cũ', roofTone: ROOF_TONES[2], hasLantern: true, subtitle: 'Bóng vàng hắt tường vôi' },
  { id: 7, name: 'Nhà Chú Tư Sửa Xe', roofTone: ROOF_TONES[1], hasLantern: false, subtitle: 'Vương mùi dầu nhớt cũ' },
  { id: 8, name: 'Xóm Giếng Đá', roofTone: ROOF_TONES[3], hasLantern: true, subtitle: 'Mặt nước soi ánh trăng' },
  { id: 9, name: 'Tiệm Phở Đêm Khuya', roofTone: ROOF_TONES[4], hasLantern: true, subtitle: 'Nước dùng còn âm ấm' },
  { id: 10, name: 'Nhà Bà Ngoại Trồng Cau', roofTone: ROOF_TONES[0], hasLantern: false, subtitle: 'Sân gạch đỏ mát rượi' },
  { id: 11, name: 'Sân Đình Cổ Kính', roofTone: ROOF_TONES[5], hasLantern: true, subtitle: 'Cây đa nghiêng bóng dài' },

  { id: 12, name: 'Tiệm May Áo Dài Cũ', roofTone: ROOF_TONES[0], hasLantern: true, subtitle: 'Tiếng kéo ngủ yên rồi' },
  { id: 13, name: 'Quán Bún Đậu Mắm Tôm', roofTone: ROOF_TONES[4], hasLantern: false, subtitle: 'Mẹt tre xếp gọn gàng' },
  { id: 14, name: 'Nhà Ông Sáu Chơi Cờ', roofTone: ROOF_TONES[1], hasLantern: true, subtitle: 'Bàn cờ tướng bỏ dở' },
  { id: 15, name: 'Hẻm Gió Bấc', roofTone: ROOF_TONES[3], hasLantern: false, subtitle: 'Cửa gỗ kẽo kẹt nhẹ' },
  { id: 16, name: 'Nhà Thím Hai Bán Xôi', roofTone: ROOF_TONES[2], hasLantern: true, subtitle: 'Lá chuối hong trước sân' },
  { id: 17, name: 'Tiệm Sách Cũ Góc Phố', roofTone: ROOF_TONES[5], hasLantern: true, subtitle: 'Mùi giấy cũ dịu êm' },

  { id: 18, name: 'Căn Nhà Mái Ngói Đỏ', roofTone: ROOF_TONES[2], hasLantern: false, subtitle: 'Rêu xanh bám bậc thềm' },
  { id: 19, name: 'Nhà Anh Bảy Nuôi Chim', roofTone: ROOF_TONES[3], hasLantern: true, subtitle: 'Lồng chim che áo vải' },
  { id: 20, name: 'Hẻm Đá Cuội', roofTone: ROOF_TONES[1], hasLantern: false, subtitle: 'Bước chân dễ vang khẽ' },
  { id: 21, name: 'Tiệm Bánh Mì Nóng', roofTone: ROOF_TONES[4], hasLantern: true, subtitle: 'Lò than nguội dần đi' },
  { id: 22, name: 'Nhà Bác Năm Bảo Vệ', roofTone: ROOF_TONES[5], hasLantern: false, subtitle: 'Chiếc còi treo đầu cửa' },
  { id: 23, name: 'Sân Thượng Đón Gió', roofTone: ROOF_TONES[0], hasLantern: true, subtitle: 'Dây đèn chớp mờ xa' },

  { id: 24, name: 'Nhà Cô Chín Giặt Ủi', roofTone: ROOF_TONES[1], hasLantern: true, subtitle: 'Thơm ngát mùi xà bông' },
  { id: 25, name: 'Quán Cà Phê Vợt', roofTone: ROOF_TONES[4], hasLantern: true, subtitle: 'Khói phin còn phảng phất' },
  { id: 26, name: 'Ngõ Cây Khế Ngọt', roofTone: ROOF_TONES[3], hasLantern: false, subtitle: 'Quả vàng rụng dưới hiên' },
  { id: 27, name: 'Nhà Chú Tám Thợ Mộc', roofTone: ROOF_TONES[2], hasLantern: false, subtitle: 'Mùi gỗ mít thơm lừng' },
  { id: 28, name: 'Tiệm Tạp Hóa Đèn Dầu', roofTone: ROOF_TONES[0], hasLantern: true, subtitle: 'Kính tủ bám bụi sương' },
  { id: 29, name: 'Hẻm Lá Me Bay', roofTone: ROOF_TONES[5], hasLantern: true, subtitle: 'Đường đêm phủ lá nhỏ' },

  { id: 30, name: 'Nhà Bà Tư Bán Chè', roofTone: ROOF_TONES[4], hasLantern: true, subtitle: 'Nồi nước đường đậy kín' },
  { id: 31, name: 'Tiệm Giày Cũ Bình Dân', roofTone: ROOF_TONES[1], hasLantern: false, subtitle: 'Hàng dép ngay ngắn đều' },
  { id: 32, name: 'Nhà Bác Ba Đánh Cá', roofTone: ROOF_TONES[3], hasLantern: true, subtitle: 'Tấm lưới vắt bờ rào' },
  { id: 33, name: 'Ngõ Trúc Xanh', roofTone: ROOF_TONES[5], hasLantern: false, subtitle: 'Lá xào xạc trong đêm' },
  { id: 34, name: 'Nhà Ông Tư Đọc Báo', roofTone: ROOF_TONES[2], hasLantern: true, subtitle: 'Ghế mây đặt cạnh cửa' },
  { id: 35, name: 'Cổng Chào Cuối Xóm', roofTone: ROOF_TONES[0], hasLantern: true, subtitle: 'Ánh đèn vàng canh ngõ' },
];

export const SLIPPER_ITEMS: SlipperItem[] = [
  { id: 'toong-trang', name: 'Dép tổ ong huyền thoại', color: '#F4E8C1', accent: '#C2A878', kind: 'toong' },
  { id: 'lao-xanh', name: 'Dép lào xanh dương', color: '#4EA8DE', accent: '#F8FAFC', kind: 'lao' },
  { id: 'sneaker', name: 'Sneaker trắng tinh', color: '#F1F5F9', accent: '#EE964B', kind: 'sneaker' },
  { id: 'quai-hau', name: 'Dép quai hậu học sinh', color: '#334155', accent: '#F4D35E', kind: 'quaihau' },
  { id: 'ca-map', name: 'Dép cá mập hồng phấn', color: '#F28482', accent: '#F8FAFC', kind: 'camap' },
  { id: 'dep-bong', name: 'Dép bông giữ ấm', color: '#B8B8D1', accent: '#EE964B', kind: 'bong' },
];

export const POCKET_ITEMS: PocketItem[] = [
  { id: 'wallet', name: 'Ví da dày cộm', shortLabel: 'Ví tiền', color: '#8D5B4C', accent: '#F4D35E', kind: 'wallet' },
  { id: 'phone', name: 'Điện thoại sáng màn', shortLabel: 'Điện thoại', color: '#38BDF8', accent: '#0F172A', kind: 'phone' },
  { id: 'ring', name: 'Nhẫn vàng 9999', shortLabel: 'Nhẫn vàng', color: '#F4D35E', accent: '#FFFBEB', kind: 'ring' },
  { id: 'watch', name: 'Đồng hồ cổ điển', shortLabel: 'Đồng hồ', color: '#CBD5E1', accent: '#EE964B', kind: 'watch' },
  { id: 'earbuds', name: 'Tai nghe không dây', shortLabel: 'Tai nghe', color: '#E2E8F0', accent: '#4ECDC4', kind: 'earbuds' },
  { id: 'chain', name: 'Dây chuyền bạc', shortLabel: 'Dây chuyền', color: '#F1F5F9', accent: '#F4D35E', kind: 'chain' },
];

export const WIN_TITLES: Record<GameMode, Record<string, { title: string; sub: string }>> = {
  '18': {
    '6': {
      title: 'Bàn Tay Gió Thoảng Phố Đêm',
      sub: 'Sáu món trôi gọn vào túi áo, người đi đường vẫn tưởng mình đánh rơi ở quán trà đá.',
    },
    '9': {
      title: 'Nghệ Nhân Móc Ví Không Đổ Mồ Hôi',
      sub: 'Camera quay ngang quay dọc cũng chỉ thu được bóng chiếc nón lá lướt qua ánh đèn vàng.',
    },
    '12': {
      title: 'Huyền Thoại Hai Ngón Xuyên Màn Đêm',
      sub: 'Mười hai chiến lợi phẩm trong một chuyến dạo phố, đến cả bác xe ôm cũng phải bái phục.',
    },
  },
  '36': {
    '9': {
      title: 'Đôi Chân Trần Giữa Đêm Trường',
      sub: 'Chín đôi dép êm ái biến mất trước khi gà xóm kịp cựa mình gáy canh ba.',
    },
    '12': {
      title: 'Ông Hoàng Tổ Ong Xóm Bóng Tối',
      sub: 'Đủ bộ tổ ong, dép lào, sneaker — cả hẻm sáng hôm sau đồng loạt đi chân đất ra quán phở.',
    },
    '18': {
      title: 'Bóng Ma Kho Dép Cả Khu Phố',
      sub: 'Mười tám đôi không thiếu một chiếc lẻ, ngay cả chó nhà bác tổ trưởng cũng ngơ ngác.',
    },
  },
  ASIAN: {
    '3/6': {
      title: 'Tân Binh Phố Cổ Hai Tay Đều Trội',
      sub: 'Vừa kịp lướt tay giữa đường, vừa gọn gàng thu dọn bậc thềm hai dãy nhà.',
    },
    '6/12': {
      title: 'Hiệp Sĩ Bóng Đêm Đa Năng Vô Đối',
      sub: 'Đường phố lẫn xóm ngõ đều nằm gọn trong nhịp thở lén lút của bậc thầy.',
    },
    '9/18': {
      title: 'Đại Tông Sư Ngõ Nhỏ Lẫm Liệt',
      sub: 'Đỉnh cao song thủ toàn năng — nửa đêm không ai nghe tiếng bước chân mà sáng ra mất sạch.',
    },
  },
};

export const LOSE_TITLES: Record<GameMode, { title: string; sub: string }[]> = {
  '18': [
    {
      title: 'Bàn Tay Vàng Trong Làng Bị Tóm',
      sub: 'Chưa kịp rút tay khỏi túi thì chủ ví đã quay lại mời đi uống trà đắng.',
    },
    {
      title: 'Chạy Không Kịp Quần — Đồn Chờ Sẵn',
      sub: 'Còi huýt vang cả ngã tư, đèn xe máy chiếu sáng như sân khấu hội làng.',
    },
    {
      title: 'Cầm Nhầm Ví Anh Dân Phòng',
      sub: 'Pha xử lý táo bạo bậc nhất năm nhưng kết thúc bằng một biên bản dài hai trang.',
    },
  ],
  '36': [
    {
      title: 'Chó Rượt Mất Cả Dép Nhà Mình',
      sub: 'Vào hiên lấy tổ ong, lúc chạy ra còn để quên luôn đôi dép lào làm tang vật.',
    },
    {
      title: 'Đèn Bật Sáng — Cười Trừ Đi Về',
      sub: 'Ánh đèn cảm biến chiếu thẳng mặt, đành vờ cúi xuống buộc dây giày vô hình.',
    },
    {
      title: 'Bác Tổ Trưởng Ghi Sổ Nam Tào',
      sub: 'Sáng mai cả xóm họp tổ dân phố và tên của bạn nằm ngay dòng đầu tiên.',
    },
  ],
  ASIAN: [
    {
      title: 'Vừa Móc Ví Vừa Dẫm Dép — Tự Lộ',
      sub: 'Song thủ quá nhanh khiến chính mình vấp ngay bậc thềm nhà cô Ba tạp hóa.',
    },
    {
      title: 'Chó Sủa Bên Trái, Dân Phòng Bên Phải',
      sub: 'Chiến thuật bao vây không góc chết, đúng chuẩn độ khó huyền thoại châu Á.',
    },
    {
      title: 'Bỏ Nghề Về Bán Trà Đá Cho Lành',
      sub: 'Thôi thì kê ghế nhựa đầu ngõ bán hướng dương, đỡ phải chạy trốn giữa đêm sương.',
    },
  ],
};

export interface TitleCatalogEntry {
  title: string;
  sub: string;
  category: 'win' | 'lose' | 'secret';
  mode: GameMode;
  condition: string;
}

export const TITLE_CATALOG: TitleCatalogEntry[] = [
  ...(['18', '36', 'ASIAN'] as GameMode[]).flatMap((mode) =>
    Object.entries(WIN_TITLES[mode]).map(([goalKey, info]) => ({
      title: info.title,
      sub: info.sub,
      category: 'win' as const,
      mode,
      condition:
        mode === '18'
          ? `Hoàn thành mốc ${goalKey} món đồ ở chế độ 18`
          : mode === '36'
            ? `Hoàn thành mốc ${goalKey} đôi dép ở chế độ 36`
            : `Hoàn thành mốc ${goalKey} (ví/dép) ở chế độ ASIAN`,
    }))
  ),
  ...(['18', '36', 'ASIAN'] as GameMode[]).flatMap((mode) =>
    LOSE_TITLES[mode].map((info) => ({
      title: info.title,
      sub: info.sub,
      category: 'lose' as const,
      mode,
      condition: `Nhận ngẫu nhiên khi bị phát hiện 3 lần ở chế độ ${mode}`,
    }))
  ),
  {
    title: EASTER_EGG_TITLE,
    sub: 'Kỳ tích huyền thoại khi quét sạch cả ba mốc thử thách của xóm 36.',
    category: 'secret',
    mode: '36',
    condition: 'Hoàn thành đủ cả 3 mốc 9, 12 và 18 đôi dép ở chế độ 36',
  },
];

export const TOTAL_TITLES_COUNT = TITLE_CATALOG.length;

export function createDefaultProgress(): SavedProgress {
  return {
    completed36: { '9': false, '12': false, '18': false },
    completed18: { '6': false, '9': false, '12': false },
    completedAsian: { '3/6': false, '6/12': false, '9/18': false },
    easterEggUnlocked: false,
    unlockedTitles: [],
    totalWins: 0,
    totalLosses: 0,
    bestAlertWin: null,
    muted: false,
  };
}

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const def = createDefaultProgress();
    return {
      completed36: { ...def.completed36, ...(parsed.completed36 || {}) },
      completed18: { ...def.completed18, ...(parsed.completed18 || {}) },
      completedAsian: { ...def.completedAsian, ...(parsed.completedAsian || {}) },
      easterEggUnlocked: Boolean(parsed.easterEggUnlocked),
      unlockedTitles: Array.isArray(parsed.unlockedTitles) ? parsed.unlockedTitles : [],
      totalWins: typeof parsed.totalWins === 'number' ? parsed.totalWins : 0,
      totalLosses: typeof parsed.totalLosses === 'number' ? parsed.totalLosses : 0,
      bestAlertWin: typeof parsed.bestAlertWin === 'number' ? parsed.bestAlertWin : null,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors inside constrained webviews
  }
}

export function getBaselineAlert(strikesUsed: number): number {
  if (strikesUsed <= 0) return 0;
  if (strikesUsed === 1) return 24;
  return 48;
}

export function getSensitivityMultiplier(strikesUsed: number): number {
  if (strikesUsed <= 0) return 1;
  if (strikesUsed === 1) return 1.32;
  return 1.65;
}

export function getAlertStateText(alert: number): {
  label: string;
  tone: 'safe' | 'caution' | 'danger' | 'critical';
} {
  if (alert < 35) return { label: 'An toàn', tone: 'safe' };
  if (alert < 65) return { label: 'Nghi ngờ', tone: 'caution' };
  if (alert < 88) return { label: 'Căng thẳng', tone: 'danger' };
  return { label: 'Báo động!', tone: 'critical' };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
