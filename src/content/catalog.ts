export type ThemeMode = 'obsidian' | 'ivory';

export type HardwareCategory = 'all' | 'dac' | 'amp' | 'power';

export type HardwareSchematicId =
  | 'flagship-dac'
  | 'studio-dac'
  | 'mini-poly'
  | 'flagship-amp'
  | 'studio-amp'
  | 'reference-lpsu';

export interface ThemeDefinition {
  id: ThemeMode;
  label: string;
  zhLabel: string;
}

export interface CinemaAct {
  id: string;
  numeral: string;
  title: string;
  subtitle: string;
  body: string;
  caption: string;
  metricLabel: string;
  metricValue: string;
}

export interface HardwareProduct {
  id: string;
  series: 'DSD Design' | 'Kiku Acoustic';
  tier: string;
  category: Exclude<HardwareCategory, 'all'>;
  name: string;
  zhName: string;
  status: string;
  formFactor: string;
  widthMm: number;
  heightMm: number;
  signatureSpec: string;
  tagline: string;
  description: string;
  highlights: string[];
  architectureMetrics: { label: string; value: string }[];
  image?: {
    src: string;
    alt: string;
    caption: string;
    aspect: 'portrait' | 'landscape';
  };
  schematicId: HardwareSchematicId;
}

export interface CableShowcaseItem {
  id: string;
  name: string;
  zhCategory: string;
  tier: string;
  image: string;
  alt: string;
  headline: string;
  summary: string;
  callouts: {
    layer: string;
    title: string;
    detail: string;
    depthIndex: 0 | 1 | 2;
  }[];
}

export interface MaterialSwatch {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  finish: 'aluminum' | 'gold-copper' | 'carbon-weave';
}

export const SITE_COPY = {
  brand: 'Kiku Acoustic',
  secondaryBrand: 'Ultimate Design',
  seriesBrand: 'DSD Design',
  navLabel: '主导航',
  themeLabel: '展馆光影基调',
  menuOpen: '菜单',
  menuClose: '收起',
  closeDrawer: '关闭详页',
  schematicCaption: '工业比例结构图',
  backToTop: '回到开篇',
  copyright: 'Kiku Acoustic × Ultimate Design · 全分立电声架构展馆',
};

export const THEME_MODES: ThemeDefinition[] = [
  { id: 'obsidian', label: 'Obsidian', zhLabel: '黑曜暮紫' },
  { id: 'ivory', label: 'Ivory', zhLabel: '暖白画廊' },
];

export const NAV_ITEMS = [
  { id: 'cinema', label: '声音剧场' },
  { id: 'family', label: '家族比例' },
  { id: 'atelier', label: '工艺矩阵' },
  { id: 'cables', label: '科学线材' },
  { id: 'horizon', label: '软件与未来' },
] as const;

export const HERO_COPY = {
  kicker: 'Kiku Acoustic 与 Ultimate Design',
  headlineLines: ['让声音，', '以最初的模样抵达。'],
  subtitle:
    '不修饰，不衰减，不向公版芯片的流水线妥协。我们以全分立多角度声学架构与纯粹模拟工艺，把录音现场最本真的那一刻，毫发无损地还给听者。',
  primaryCta: '步入声学剧场',
  secondaryCta: '浏览全系器物',
  footNote: '六大核心硬件已完成研发定型，覆盖从掌心便携到旗舰分体参考系统。',
};

export const CINEMA_ACTS: CinemaAct[] = [
  {
    id: 'origin',
    numeral: '一',
    title: '原初的脆弱',
    subtitle: '音乐在离开录音棚的那一刻，本该毫无保留。',
    body: '然而绝大多数商业器材依赖现成通用解码芯片与传统傅里叶滤波，在乐器瞬态到来之前便悄然种下前振铃拖影，让本该清澈的泛音与空气感在无形中衰减、蒙尘。',
    caption: '传统单维滤波前振铃与能量拖影示意',
    metricLabel: '传统瓶颈',
    metricValue: '预振铃拖影与微动态衰减',
  },
  {
    id: 'lens',
    numeral: '二',
    title: '擦除妥协',
    subtitle: '拖动光学透镜，亲眼见证全分立多角度重构如何还原本真。',
    body: '我们抛开商用芯片黑盒，在自研硬件计算核内以全分立多角度并行解析声音的时间、相位与能量分布；严守物理因果律，让阶跃前振铃严格归零，只留下未曾衰减的原始瞬态。',
    caption: '左右拖动透镜，实时对照传统滤波与零前振铃多角度还原',
    metricLabel: '核心承诺',
    metricValue: '0% 阶跃前振铃 · 零衰减瞬态',
  },
  {
    id: 'silence',
    numeral: '三',
    title: '寂静的骨架',
    subtitle: '只有底噪彻底隐退，微弱的松香与呼吸才会浮现。',
    body: '数字核之外，放大主通路坚持全分立纯甲类拓扑、拒绝集成运放染色；供电系统则彻底剥离单片机与固件时钟，以双独立隔离绕组线电构筑近乎绝对寂静的物理声学底噪。',
    caption: '全平衡纯甲类对称通路与零单片机双隔离线性电源架构',
    metricLabel: '模拟纯度',
    metricValue: '主通路零运放 · 电源零数字时钟',
  },
  {
    id: 'form',
    numeral: '四',
    title: '从掌心到听音室',
    subtitle: '同一套声学信仰，化作完整定型的六大物理形态。',
    body: '无论是能装入口袋的全层物理隔离便携解码，还是精密叠放的 240 毫米桌面三体西装，抑或为大型参考听音室而生的旗舰全尺寸解码与纯甲类耳放——全系均已完成研发定型。',
    caption: '全系六大定型器物按真实物理轮廓同框展开',
    metricLabel: '家族完成度',
    metricValue: '旗舰 / 中尺寸 / 便携 / 线电全系完工',
  },
];

export const HARDWARE_COPY = {
  chapter: '家族比例',
  title: '从掌心随行到旗舰母舰，按真实尺度排布的完整定型矩阵。',
  lead: '大尺寸旗舰、中尺寸桌面西装、小尺寸全隔离便携与纯硬件线性电源均已完成研发定型。点选下方任意比例轮廓，即可展开该器物的完整架构手记。',
  filters: '筛选器材类别',
  categories: [
    { id: 'all' as HardwareCategory, label: '全部六款' },
    { id: 'dac' as HardwareCategory, label: '解码器' },
    { id: 'amp' as HardwareCategory, label: '纯甲类放大' },
    { id: 'power' as HardwareCategory, label: '线性电源' },
  ],
};

export const HARDWARE_PRODUCTS: HardwareProduct[] = [
  {
    id: 'dsd-reference',
    series: 'DSD Design',
    tier: '旗舰大尺寸解码',
    category: 'dac',
    name: 'DSD Design Reference',
    zhName: '旗舰大尺寸全分立解码器',
    status: '已完成研发定型',
    formFactor: '340 × 68 mm 旗舰全尺寸机箱',
    widthMm: 340,
    heightMm: 68,
    signatureSpec: '全分立多角度解码 × 双独立飞秒时钟',
    tagline: '不妥协的旗舰解码母舰，以完整物理尺度释放零前振铃声学重构。',
    description:
      '为大型参考两声道与顶级耳机系统打造的旗舰大尺寸解码器。分腔屏蔽的数字计算域、双独立飞秒有源时钟重定时与高阶全差分模拟重构网络联合求解，令极微弱的残响尾音与庞大动态同样从容。',
    highlights: [
      '全分立多角度空间解码架构，彻底超越通用商用芯片的单一流水线妥协',
      '零前振铃因果时域重构引擎，保持乐器瞬态与自然泛音毫发无损',
      '物理耦合超静单比特调制与全差分模拟重构网络联合优化',
      '独立分腔全铝 CNC 屏蔽机身，隔绝数字与模拟腔体互扰',
    ],
    architectureMetrics: [
      { label: '解码范式', value: '全分立多角度' },
      { label: '时域纪律', value: '0% 阶跃前振铃' },
      { label: '时钟架构', value: '双独立飞秒时钟' },
      { label: '当前状态', value: '旗舰已完工' },
    ],
    schematicId: 'flagship-dac',
  },
  {
    id: 'kiku-ref-amp',
    series: 'Kiku Acoustic',
    tier: '旗舰大尺寸耳放前级',
    category: 'amp',
    name: 'Kiku Reference Amp',
    zhName: '旗舰大尺寸纯甲类耳放前级',
    status: '已完成研发定型',
    formFactor: '340 × 74 mm 旗舰双单声道机箱',
    widthMm: 340,
    heightMm: 74,
    signatureSpec: '100% 全分立无运放主通路 × 双单声道纯甲类',
    tagline: '深不可测的纯甲类电流储备，从容驾驭世间所有参考级头戴耳机与后级系统。',
    description:
      '与旗舰大尺寸解码器天生一对的参考级纯甲类耳放及全平衡线路前级。双单声道镜像布局、大容量低阻储能阵列与完全剔除集成运放的纯分立主信号路径，让低阻平板与高阻动圈皆展现松弛而凌厉的真实质感。',
    highlights: [
      '音频主通路零集成运放，100% 全分立精密模拟放大架构',
      '双单声道镜像独立供电与高裕量纯甲类输出级',
      '兼顾参考级平衡耳机驱动与极低失真平衡/单端线路前级输出',
      '纯硬件瞬态安全保护机制，绝不侵入主音频通路',
    ],
    architectureMetrics: [
      { label: '放大架构', value: '双单声道纯甲类' },
      { label: '主通路纯度', value: '100% 全分立' },
      { label: '系统定位', value: '旗舰耳放 / 前级' },
      { label: '当前状态', value: '旗舰已完工' },
    ],
    schematicId: 'flagship-amp',
  },
  {
    id: 'dsd-studio',
    series: 'DSD Design',
    tier: '中尺寸参考解码',
    category: 'dac',
    name: 'DSD Design Studio',
    zhName: '中尺寸桌面参考解码器',
    status: '已完成研发定型',
    formFactor: '240 × 50 mm 桌面统一西装',
    widthMm: 240,
    heightMm: 50,
    signatureSpec: '多层黑金沉金母板 × 统一 CNC 桌面核心',
    tagline: '将旗舰级全分立多角度解码浓缩进 240 毫米极简桌面比例。',
    description:
      'Kiku 三体桌面参考系统的数字心脏。高密度多层黑金沉金阻抗控制主板配合精雕全铝屏蔽机身，完整承袭旗舰级因果时域重构与全差分模拟重构技术，让书桌亦拥有参考级监听声场。',
    highlights: [
      '与中尺寸前级耳放、双路线性电源共享 240 毫米统一工业美学轮廓',
      '精密配对的全差分平衡模拟输出级，呈现宽阔而稳定的立体声结像',
      '支持原生无损直通与零前振铃因果重构双模式无缝切换',
      '多层黑金沉金精密制造工艺，严苛公差闭环定型',
    ],
    architectureMetrics: [
      { label: '桌面比例', value: '240mm 统一西装' },
      { label: '母板工艺', value: '多层黑金沉金' },
      { label: '时钟系统', value: '双独立飞秒域' },
      { label: '当前状态', value: '中尺寸已完工' },
    ],
    image: {
      src: 'assets/dsd_design_pcba_sanitized.jpg',
      alt: 'DSD Design Studio 多层黑金沉金主板实拍',
      caption: 'DSD Design 多层黑金沉金主板实拍（敏感标识已脱敏）',
      aspect: 'portrait',
    },
    schematicId: 'studio-dac',
  },
  {
    id: 'kiku-studio-amp',
    series: 'Kiku Acoustic',
    tier: '中尺寸前级耳放',
    category: 'amp',
    name: 'Kiku Studio Amp',
    zhName: '中尺寸全分立前级耳放',
    status: '已完成研发定型',
    formFactor: '240 × 50 mm 桌面统一西装',
    widthMm: 240,
    heightMm: 50,
    signatureSpec: '四臂全分立纯甲类 × 128 级精密继电器音控',
    tagline: '温润与凌厉并存的桌面纯甲类前级耳放，每一级音量切换皆精准无过冲。',
    description:
      '为桌面参考西装量身雕琢的四臂全分立纯甲类耳放与平衡前级。内部集成双声道独立并联稳压、模块化可换分立放大级与 128 级精密继电器音量矩阵，令极低音量下依然保持仪器级左右声道平衡。',
    highlights: [
      '四臂全分立纯甲类放大架构，音频主通路零集成运放',
      '128 级精密继电器音量衰减，彻底告别机械电位器偏音与切换冲击',
      '模块化可换分立放大级设计，预留跨代声学调校可能',
      '无缝兼任桌面旗舰耳放与高品质双单声道线路前级',
    ],
    architectureMetrics: [
      { label: '音量控制', value: '128 级精密继电器' },
      { label: '通路架构', value: '四臂全分立纯甲类' },
      { label: '机身尺度', value: '240mm 统一西装' },
      { label: '当前状态', value: '中尺寸已完工' },
    ],
    schematicId: 'studio-amp',
  },
  {
    id: 'kiku-ref-lpsu',
    series: 'Kiku Acoustic',
    tier: '纯硬件线性电源',
    category: 'power',
    name: 'Kiku Reference LPSU',
    zhName: '纯硬件双路线性电源',
    status: '已完成研发定型',
    formFactor: '240 × 54 mm 独立静音电源箱',
    widthMm: 240,
    heightMm: 54,
    signatureSpec: '零单片机零固件纯模拟 × 双独立隔离供电域',
    tagline: '彻底拿走每一颗数字控制芯片，只为换来听音室里最深邃的漆黑静谧。',
    description:
      '数字器材与模拟放大共享电源会悄悄抹平音乐的微动态层次。Kiku Reference LPSU 采用双独立隔离绕组与两路彻底解耦的纯线性稳压架构，整机零单片机、零固件、零高频时钟，并内置微秒级纯硬件多重保护。',
    highlights: [
      '0 单片机 / 0 固件纯硬件模拟架构，根除数字控制噪声回灌',
      '双独立隔离大电流直流输出，同时静默服务解码与纯甲类耳放',
      '极低输出纹波与深层工频抑制，令声音轮廓更凝练立体',
      '严苛初次级安规隔离与纯模拟微秒级过压/过流/过温锁断',
    ],
    architectureMetrics: [
      { label: '数字时钟', value: '0 MCU / 0 固件' },
      { label: '输出域', value: '双路完全独立隔离' },
      { label: '安全机制', value: '微秒级纯硬件锁断' },
      { label: '当前状态', value: '线电已完工' },
    ],
    schematicId: 'reference-lpsu',
  },
  {
    id: 'dsd-minipoly',
    series: 'DSD Design',
    tier: '小尺寸便携解码',
    category: 'dac',
    name: 'DSD Design Mini-Poly',
    zhName: '小尺寸便携全隔离解码',
    status: '已完成研发定型',
    formFactor: '78 × 27 mm 掌心一体 CNC',
    widthMm: 78,
    heightMm: 27,
    signatureSpec: '全层物理电气隔离沟 × 恒质心零漂移调制',
    tagline: '掌心尺寸之内，筑起全层物理电气隔离沟道，走到哪里都是参考听音室。',
    description:
      '小巧从来不该是音质衰减的借口。Mini-Poly 在紧凑一体 CNC 铝合金机身中贯通全层无铜物理电气隔离沟，彻底切断手机与电脑的开关噪声和地环路；配合严格对称的恒质心调制，随时随地还原干净利落的参考之声。',
    highlights: [
      '全层高速物理电气隔离，阻隔前端计算设备开关噪声与地环路干扰',
      '对称恒质心单比特调制，实现零脉位漂移与极净背景',
      '便携直连与独立网络播控自由切换，配双平衡/单端继电器输出',
      '一体精雕铝合金机身，三维装配零干涉公差设计',
    ],
    architectureMetrics: [
      { label: '电气隔离', value: '全层物理隔离沟' },
      { label: '调制架构', value: '恒质心零漂移' },
      { label: '便携尺度', value: '78mm 掌心一体' },
      { label: '当前状态', value: '小尺寸已完工' },
    ],
    image: {
      src: 'assets/minipoly_3d_exploded_sanitized.png',
      alt: 'DSD Design Mini-Poly 便携全隔离解码器三维爆炸装配图',
      caption: 'Mini-Poly 全层隔离与一体 CNC 机身三维爆炸结构图',
      aspect: 'landscape',
    },
    schematicId: 'mini-poly',
  },
];

export const ATELIER_MATRIX_COPY = {
  chapter: '工艺矩阵',
  title: '看不见的秩序，听得见的克制。',
  lead: '我们不做音箱箱体，也不做耳机换能器本体——把全部心力留在最决定声音纯度的上游信号链里，用材质、结构与真实触感说话。',
  editorialEssay: {
    label: '声学手记',
    quote: '「最好的器材应当在音乐响起三秒后彻底隐身。」',
    body: '发烧世界从不缺夸张的修饰与昂贵的神话。我们相信另一种更诚实的美学：把数字还原的预振铃彻底抹去，把模拟通路的集成运放全部换成分立器件，把线性电源里的单片机干脆拿掉——当所有不该存在的干扰都退场，原始录音里呼吸、木腔与空气的真实温度自然会回来。',
    signature: 'Kiku Acoustic 与 Ultimate Design 声学工作室',
  },
  pcbaStory: {
    label: '主板实拍',
    title: '多层黑金沉金母板',
    body: '对称差分走线、就近时钟重定时与严格阻抗控制——这是真实下线的精密母板，而非停留在纸面的渲染概念。',
  },
  minipolyStory: {
    label: '掌心结构',
    title: '一道物理隔离沟，隔开喧嚣世界',
    body: '在掌心宽度内贯穿全部铜层建立无铜隔离带，把手机与电脑的高频噪声挡在声学模拟区之外。',
  },
  silenceStory: {
    label: '供电哲学',
    title: '零单片机，零固件，零妥协',
    body: '线性电源本该是一汪绝对平静的深潭。剔除一切控制芯片与数字时钟后，解码与纯甲类放大方能获得毫无涟漪的能量供给。',
    facts: [
      { value: '0', label: '电源内单片机与固件数' },
      { value: '2', label: '完全电气隔离的独立绕组供电域' },
      { value: '128', label: '步进无过冲精密继电器音量矩阵' },
    ],
  },
  attenuatorStory: {
    label: '触感器物',
    title: '128 级精密继电器衰减器',
    body: '拖动或轻按旋钮，感受每一级 -0.5 dB 精密步进与单调零过冲的安静掌控感。',
  },
};

export const MATERIAL_SWATCHES: MaterialSwatch[] = [
  {
    id: 'aluminum',
    name: '6061-T6 实心阳极氧化铝',
    subtitle: '微珠喷砂与精密倒角',
    description: '高刚性一体铣削屏蔽腔体，以温润细腻的金属手感抑制机箱微谐振。',
    finish: 'aluminum',
  },
  {
    id: 'gold-copper',
    name: '多层黑金沉金精密母板',
    subtitle: '高一致性差分阻抗平面',
    description: '亚微米级沉金工艺与独立模拟地回流层，守护微弱音频信号的长期稳定性。',
    finish: 'gold-copper',
  },
  {
    id: 'carbon-weave',
    name: '密织纯碳纤维机械阻尼网',
    subtitle: '声学阻尼与柔顺悬垂',
    description: '包裹于三级正交嵌套导体之外，化解微振动听诊器效应并赋予优雅手感。',
    finish: 'carbon-weave',
  },
];

export const CABLE_COPY = {
  chapter: '科学线材',
  title: 'Ultimate Design：用电磁物理与微米公差，终结线材玄学。',
  lead: '从旗舰耳塞线、头戴式大耳线到五层复合屏蔽参考信号线，每一代结构都经过静电场有限元仿真、十万组几何公差筛选与双盲统计验证。',
};

export const CABLE_GALLERY: CableShowcaseItem[] = [
  {
    id: 'firework',
    name: 'Ultimate I · Firework',
    zhCategory: '旗舰头戴 / 耳塞升级线',
    tier: 'Ultimate Design 塔尖系列',
    image: 'assets/ultimate_firework_sanitized.png',
    alt: 'Ultimate I Firework 三级正交嵌套与纯碳纤维阻尼护网剥层图',
    headline: '三级正交嵌套几何，全长参数化零干涉编织。',
    summary:
      '子束顺时针、声道束逆时针、总绞顺时针的三级正交对称绞合，外覆密织纯碳纤维阻尼护网，在电磁对称、超低回路阻抗与柔顺佩戴间达成严格物理平衡。',
    callouts: [
      {
        layer: '导体几何',
        title: '三级正交对称绞合',
        detail: '多股独立绝缘精绞束逐级反向正交嵌套，消除集肤与邻近效应带来的相位畸变。',
        depthIndex: 0,
      },
      {
        layer: '介质公差',
        title: '十万组蒙特卡洛公差筛选',
        detail: '结合二维静电场有限元收敛求解，严控每米分布电容与电感一致性。',
        depthIndex: 1,
      },
      {
        layer: '阻尼护网',
        title: '密织纯碳纤维阻尼层',
        detail: '全长参数化三维中心线零碰撞验证，柔和垂坠且大幅抑制听诊器效应。',
        depthIndex: 2,
      },
    ],
  },
  {
    id: 'ultimate-ii',
    name: 'Ultimate II · Reference',
    zhCategory: '旗舰双声道混合介质线',
    tier: 'Ultimate Design 旗舰系列',
    image: 'assets/ultimate_ii_sanitized.png',
    alt: 'Ultimate II 双声道三级嵌套混合介质旗舰线剥层图',
    headline: '空气隙混合介质结构，还原毫无阻滞的高频空气感。',
    summary:
      '专为高灵敏度旗舰耳塞与参考级头戴耳机打造。采用连续分叉零中段焊点工艺与精密空气隙几何支撑，显著降低有效介电常数与高频衰减。',
    callouts: [
      {
        layer: '连续分叉',
        title: '零中段焊点完整走线',
        detail: '从插头端直达换能器接口保持导体连续，避免中间接点引入阻抗突变。',
        depthIndex: 0,
      },
      {
        layer: '空气隙介质',
        title: '低损耗混合介质排布',
        detail: '以精密几何结构降低有效介电损耗，让泛音衰减保持自然通透。',
        depthIndex: 1,
      },
      {
        layer: '双盲验证',
        title: '可重复双盲统计检验',
        detail: '每一版定型线材均配以实测电参数与双盲听觉验证闭环，拒绝主观玄学。',
        depthIndex: 2,
      },
    ],
  },
  {
    id: 'penta-shield',
    name: 'Penta-Shield · Interconnect',
    zhCategory: '五层复合屏蔽参考信号线',
    tier: '系统参考互联系列',
    image: 'assets/penta_shield_sanitized.png',
    alt: 'Penta-Shield 五层复合屏蔽与空位星绞参考信号线剥层图',
    headline: '五层梯度复合屏蔽与空位星绞，锁住微弱模拟信号的绝对纯净。',
    summary:
      '为桌面三体与大尺寸旗舰分体系统定制的模拟信号桥梁。五层宽频屏蔽矩阵覆盖工频至高频射频干扰，配以对称空位星绞低容拓扑，确保微动态毫发无损地抵达放大级。',
    callouts: [
      {
        layer: '空位星绞',
        title: '对称低容抗磁通芯线',
        detail: '几何抵消外部磁通干扰，同时把线间分布电容压至极低水准。',
        depthIndex: 0,
      },
      {
        layer: '五层屏蔽',
        title: '宽频梯度法拉第防护',
        detail: '五层复合屏蔽协同工作，在复杂现代家居电磁环境中守住漆黑本底。',
        depthIndex: 1,
      },
      {
        layer: '精密端接',
        title: '端到端阻抗连续互联',
        detail: '为全平衡与单端系统匹配低阻精密端接，让整条信号高速路零短板。',
        depthIndex: 2,
      },
    ],
  },
];

export const ECOSYSTEM_COPY = {
  chapter: '软件与未来',
  title: '精密硬件之上，理应拥有如水般顺滑的现代软件灵魂。',
  softwarePillars: [
    {
      label: '原生播控',
      title: '120Hz 跨端原生客户端',
      detail:
        '摒弃迟缓陈旧的传统音频界面。以现代原生客户端引擎实现 120Hz 流畅交互，自由整合高解析流媒体、本地曲库与真实硬件信号路径回读。',
    },
    {
      label: '实时内核',
      title: '极简专属实时音频系统',
      detail:
        '极低常驻内存、独占隔离核心调度与同族原生采样率直通，配合高精度真峰净空守护，让每一拍数字信号安稳抵达解码核。',
    },
    {
      label: '空间声学',
      title: '多维空间声学与全景监听',
      detail:
        '基于高精度声学建模与无损残差级处理，为近场与耳机聆听带来自然开阔的真实声场，并随持续 OTA 演进不断精进。',
    },
  ],
  horizon: {
    label: '下一代承诺',
    title: '今日六大核心器物已全部定型；明日的声学边界，仍在静水深流中向前推进。',
    summary:
      '我们已经完成了从大尺寸旗舰、中尺寸桌面西装、小尺寸便携解码到纯甲类耳放与纯硬件线性电源的完整拼图。面向未来，更深层的全分立多角度声学重构、跨设备协同声场与新一代参考级分立拓扑正在安静孕育——保持克制与耐心，直到每一次物理进步都足够成熟，再与热爱音乐的人相见。',
    commitments: [
      { label: '当前产品线', value: '全系六大核心硬件已完成研发定型' },
      { label: '软件演进', value: '跨端原生播控与声学引擎持续 OTA' },
      { label: '未来探索', value: '新一代多角度声学重构与分立参考架构' },
    ],
  },
};
