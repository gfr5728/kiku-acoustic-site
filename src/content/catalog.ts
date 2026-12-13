export type ThemeMode = 'gold' | 'amber' | 'silver';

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
  subtitle: string;
  swatch: string;
}

export interface SignalStage {
  id: string;
  index: string;
  title: string;
  enTitle: string;
  role: string;
  summary: string;
  pillars: string[];
  branch?: 'main' | 'power';
}

export interface HardwareProduct {
  id: string;
  series: 'DSD Design' | 'Kiku Acoustic';
  tier: 'Flagship Reference' | 'Studio Reference' | 'Portable Reference';
  category: Exclude<HardwareCategory, 'all'>;
  name: string;
  zhName: string;
  status: string;
  formFactor: string;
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

export const THEME_MODES: ThemeDefinition[] = [
  {
    id: 'gold',
    label: 'Obsidian Gold',
    zhLabel: '黑金沉金',
    subtitle: '黑曜精密 · 沉金参考基调',
    swatch: '#D4AF37',
  },
  {
    id: 'amber',
    label: 'Class-A Amber',
    zhLabel: '甲类琥珀',
    subtitle: '纯甲类偏置 · 温润拟真辉光',
    swatch: '#E8924F',
  },
  {
    id: 'silver',
    label: 'Reference Silver',
    zhLabel: '实验室银',
    subtitle: '冷峻计量 · 声学实验室基准',
    swatch: '#A9C4DE',
  },
];

export const NAV_ITEMS = [
  { id: 'philosophy', label: '理念', enLabel: 'Philosophy' },
  { id: 'lab', label: '解码实验室', enLabel: 'Decoding Lab' },
  { id: 'hardware', label: '全系器材', enLabel: 'Architecture' },
  { id: 'cables', label: '科学线材', enLabel: 'Interconnects' },
  { id: 'ecosystem', label: '软件与未来', enLabel: 'Horizon' },
] as const;

export const HERO_COPY = {
  eyebrow: 'KIKU ACOUSTIC × ULTIMATE DESIGN · DSD DESIGN',
  headlineLines: ['超越芯片妥协，', '全分立多角度', '声学重构。'],
  subtitle:
    '从自研全分立多角度硬件解码核、零前振铃因果时域引擎，到全分立纯甲类放大、纯硬件线性供电与科学旗舰线材——我们以第一性原理，重塑高保真电声全栈信号高速公路。',
  primaryCta: '进入多角度解码实验室',
  secondaryMeta: [
    { label: '架构范式', value: '全分立多角度解码' },
    { label: '瞬态纪律', value: '0% 阶跃前振铃' },
    { label: '产品矩阵', value: '六大核心硬件已完工' },
  ],
};

export const PHILOSOPHY_COPY = {
  eyebrow: '01 / FIRST-PRINCIPLES BOUNDARY',
  title: '以极致的聚焦，打通最核心的电声信号链。',
  lead: '市面上绝大多数播放设备受困于公版 DAC 芯片的单一流水线与传统玄学割裂。我们坚决不碰音箱箱体与耳机换能器本体，将 100% 研发密度倾注于服务全球顶级换能器的上游心脏——解码、放大、供电、科学线材与实时音频系统。',
  pillars: [
    {
      index: 'I',
      title: '全分立多角度解码',
      detail:
        '摒弃通用商用芯片的黑盒妥协。在定制硬件算核内以多角度并行解析数字信号的时间、相位与能量结构，与全差分模拟重构网络联合求解。',
    },
    {
      index: 'II',
      title: '纯甲类与零数字污染供电',
      detail:
        '放大主通路拒绝集成运放，电源域彻底剥离单片机与固件时钟，让音乐信号在真正寂静的物理基准上自由呼吸。',
    },
    {
      index: 'III',
      title: '科学取代玄学',
      detail:
        '从三维无干涉导体编织、电磁场有限元仿真到双盲统计验证与 120Hz 原生播控，每一份听感提升都有可复现的物理根基。',
    },
  ],
};

export const SIGNAL_HIGHWAY: SignalStage[] = [
  {
    id: 'source',
    index: '01',
    title: '原生播控与实时音频系统',
    enTitle: 'Source / Real-Time OS',
    role: '无损信号起点',
    summary:
      '胖原生跨端播控与极简实时音频内核协同工作，独占隔离核心与同族采样率原生直通，从第一拍杜绝系统重采样污染。',
    pillars: ['120Hz 原生跨端操控', '极低常驻内存实时内核', '真峰安全净空守护'],
    branch: 'main',
  },
  {
    id: 'cables',
    index: '02',
    title: '第一性原理科学线材',
    enTitle: 'Scientific Cables',
    role: '低畸变物理通道',
    summary:
      '基于静电场有限元仿真与微米级几何公差筛选，严守特征阻抗连续性与多维屏蔽回流，连接系统每一处精密节点。',
    pillars: ['三级正交无干涉几何', '五层复合屏蔽低容结构', '电磁仿真与双盲统计校验'],
    branch: 'main',
  },
  {
    id: 'dac',
    index: '03',
    title: '全分立多角度解码核',
    enTitle: 'Multi-Angle DAC',
    role: 'DSD Design 硅片心脏',
    summary:
      '非傅里叶因果时域重构引擎协同物理耦合超静单比特调制，在双独立飞秒时钟锁相下实现零阶跃前振铃的原生模拟还原。',
    pillars: ['全分立多角度并行解析', '零前振铃因果时域重构', '双飞秒有源时钟重定时'],
    branch: 'main',
  },
  {
    id: 'amp',
    index: '04',
    title: '全分立纯甲类放大前级',
    enTitle: 'Pure Class-A Amp',
    role: 'Kiku 模拟驱动级',
    summary:
      '100% 全分立模拟音频主通路，配以 128 级精密继电器无过冲音量控制，为旗舰头戴耳机与后级系统提供从容、瞬态凌厉的能量储备。',
    pillars: ['主通路零集成运放', '128 级精密继电器音控', '四臂全平衡纯甲类架构'],
    branch: 'main',
  },
  {
    id: 'lpsu',
    index: '05',
    title: '纯硬件双路线性电源',
    enTitle: '0-MCU Linear PSU',
    role: '独立静音能量支路',
    summary:
      '零单片机、零固件、零高频数字噪声源。双独立隔离绕组分别为解码与放大提供超低纹波纯净直流，并内置微秒级纯硬件安全锁断。',
    pillars: ['0-MCU 零数字时钟污染', '双独立隔离高流供电域', '微秒级纯硬件多重保护'],
    branch: 'power',
  },
];

export const HARDWARE_PRODUCTS: HardwareProduct[] = [
  {
    id: 'dsd-reference',
    series: 'DSD Design',
    tier: 'Flagship Reference',
    category: 'dac',
    name: 'DSD Design Reference',
    zhName: '旗舰大尺寸全分立解码器',
    status: '研发定型 · 已完工',
    formFactor: 'Full-Size Reference Chassis',
    signatureSpec: '全分立多角度解码 × 双独立飞秒时钟',
    tagline: '不妥协的参考级大尺寸解码母舰，释放全分立多角度重构的完整物理尺度。',
    description:
      '面向顶级两声道与参考级耳机系统的旗舰大尺寸解码器。内部构建独立隔离的数字算核域、飞秒重定时时钟域与全差分纯分立模拟重构域，在极低带外超声负担下重现纤毫毕现的微动态与真实舞台纵深。',
    highlights: [
      '全分立多角度空间解码架构，跳出公版商用芯片同质化桎梏',
      '零前振铃因果时域重构引擎，严格遵循物理因果律，消除预振铃听感染色',
      '物理耦合超静单比特调制与高阶全差分模拟重构网络联合求解',
      '独立分腔全铝 CNC 屏蔽机身，双独立飞秒时钟就近重定时',
    ],
    architectureMetrics: [
      { label: '解码范式', value: '全分立多角度' },
      { label: '时域特性', value: '零阶跃前振铃' },
      { label: '输出拓扑', value: '全差分精密重构' },
      { label: '工程状态', value: '旗舰定型完工' },
    ],
    schematicId: 'flagship-dac',
  },
  {
    id: 'dsd-studio',
    series: 'DSD Design',
    tier: 'Studio Reference',
    category: 'dac',
    name: 'DSD Design Studio',
    zhName: '中尺寸桌面参考解码器',
    status: '研发定型 · 已完工',
    formFactor: '240 mm Unified CNC Desktop',
    signatureSpec: '多层沉金黑金母板 × 桌面三体核心',
    tagline: '将旗舰级全分立多角度解码浓缩于 240mm 统一桌面比例，与耳放、线电浑然一体。',
    description:
      'Kiku 三体桌面西装的数字核心。采用高密度多层沉金阻抗控制母板与全铝 CNC 精密机身，完整继承旗舰级多角度硬件解码与因果时域引擎，支持高速隔离数字入口与超低抖动模拟平衡输出。',
    highlights: [
      '与 Kiku Studio Amp、Reference LPSU 共享统一桌面工业比例与美学语言',
      '高阶全差分模拟输出级，实测左右声道精密配对与极低立体声串扰',
      '支持无损原生直通与因果时域重构双模式切换',
      '工业级公差验证与全屏蔽结构，开箱即享参考级桌面基准',
    ],
    architectureMetrics: [
      { label: '机身尺度', value: '240mm 统一西装' },
      { label: '母板工艺', value: '多层黑金沉金' },
      { label: '数字时钟', value: '双独立飞秒域' },
      { label: '工程状态', value: '中尺寸已完工' },
    ],
    image: {
      src: 'assets/dsd_design_pcba_sanitized.jpg',
      alt: 'DSD Design Studio 多层黑金沉金精密主板实拍（敏感标识已脱敏）',
      caption: 'DSD Design 多层黑金沉金精密母板实拍（核心区域已脱敏）',
      aspect: 'portrait',
    },
    schematicId: 'studio-dac',
  },
  {
    id: 'dsd-minipoly',
    series: 'DSD Design',
    tier: 'Portable Reference',
    category: 'dac',
    name: 'DSD Design Mini-Poly',
    zhName: '小尺寸便携全隔离解码',
    status: '研发定型 · 已完工',
    formFactor: 'Pocket CNC Monoblock',
    signatureSpec: '全层物理电气隔离 × 恒质心零漂移调制',
    tagline: '掌心尺寸内塞入全层物理电气隔离沟道，移动与桌面场景皆享彻底纯净背景。',
    description:
      '打破“小尺寸必然妥协隔离与时钟”的行业定律。在紧凑一体 CNC 铝合金机身内，全铜层贯通无铜物理隔离沟彻底阻断前端设备地环路干扰；搭配对称恒质心调制架构，将脉冲质心锁定于恒定物理时刻，令便携解码亦拥有深邃漆黑的音乐背景。',
    highlights: [
      '全层高速物理电气隔离，彻底隔绝手机/电脑开关电源与地环路噪声',
      '严格对称恒质心单比特调制，零脉位漂移，从源头抑制偶次谐波失真',
      '便携直连与独立网络播控无缝切换，支持双平衡/单端精密继电器输出',
      '一体精雕铝合金散热屏蔽腔体，三维装配零干涉公差设计',
    ],
    architectureMetrics: [
      { label: '隔离架构', value: '全层物理隔离沟' },
      { label: '调制特性', value: '恒质心零 PPM' },
      { label: '机身形态', value: '掌心一体 CNC' },
      { label: '工程状态', value: '小尺寸已完工' },
    ],
    image: {
      src: 'assets/minipoly_3d_exploded_sanitized.png',
      alt: 'DSD Design Mini-Poly 便携全隔离解码器三维爆炸装配视图',
      caption: 'Mini-Poly 精密叠层与一体 CNC 机身三维爆炸结构图',
      aspect: 'landscape',
    },
    schematicId: 'mini-poly',
  },
  {
    id: 'kiku-ref-amp',
    series: 'Kiku Acoustic',
    tier: 'Flagship Reference',
    category: 'amp',
    name: 'Kiku Reference Amp',
    zhName: '旗舰大尺寸纯甲类耳放前级',
    status: '研发定型 · 已完工',
    formFactor: 'Full-Size Dual-Mono Flagship',
    signatureSpec: '全分立无运放主通路 × 旗舰纯甲类驱动',
    tagline: '充沛如深海的纯甲类电流储备，驾驭一切严苛平板与高阻参考级头戴耳机。',
    description:
      '专为与旗舰大尺寸解码器联袂而生的参考级纯甲类耳放与全平衡线路前级。采用双单声道镜像分立拓扑、超低内阻大容量储能阵列与零集成运放音频主通道，在大动态交响齐奏下依然维持从容控制力与自然绵密的微细节。',
    highlights: [
      '100% 全分立模拟放大主通路，双单声道物理隔离布局',
      '高裕量纯甲类输出级，轻松应对低阻平板耳机到高阻动圈全阻抗跨度',
      '全平衡继电器步进音控与参考级平衡/单端前级直出',
      '纯硬件直流偏移与过载瞬态保护，不侵入主音频信号路径',
    ],
    architectureMetrics: [
      { label: '放大拓扑', value: '双单声道纯甲类' },
      { label: '主通路架构', value: '100% 全分立' },
      { label: '角色定位', value: '耳放 + 平衡前级' },
      { label: '工程状态', value: '旗舰定型完工' },
    ],
    schematicId: 'flagship-amp',
  },
  {
    id: 'kiku-studio-amp',
    series: 'Kiku Acoustic',
    tier: 'Studio Reference',
    category: 'amp',
    name: 'Kiku Studio Amp',
    zhName: '中尺寸全分立前级耳放',
    status: '研发定型 · 已完工',
    formFactor: '240 mm Unified CNC Desktop',
    signatureSpec: '四臂全分立纯甲类 × 128 级精密继电器音控',
    tagline: '紧凑机身蕴藏参考级纯甲类控制力，128 级精密继电器步进零过冲切换。',
    description:
      '与 DSD Design Studio 精确叠放匹配的中尺寸桌面纯甲类前级耳放。主通路零集成运放，内置双声道独立并联稳压与大容量本地储能，搭配模块化可换分立放大级与 128 级精密继电器音量控制，左右声道平衡精度直逼仪器级基准。',
    highlights: [
      '四臂全分立纯甲类放大架构，兼顾宽频瞬态速度与温润质感',
      '128 级精密继电器音量衰减器，步进精准、零电位器偏音与切换过冲',
      '模块化分立放大级架构，保留面向未来的声学调校扩展空间',
      '耳放与高品质双单声道线路前级一键切换，无缝融入桌面有源系统',
    ],
    architectureMetrics: [
      { label: '音量控制', value: '128 级精密继电器' },
      { label: '通路纯度', value: '0 集成运放主通路' },
      { label: '匹配尺寸', value: '240mm 统一西装' },
      { label: '工程状态', value: '中尺寸已完工' },
    ],
    schematicId: 'studio-amp',
  },
  {
    id: 'kiku-ref-lpsu',
    series: 'Kiku Acoustic',
    tier: 'Studio Reference',
    category: 'power',
    name: 'Kiku Reference LPSU',
    zhName: '纯硬件双路线性电源',
    status: '研发定型 · 已完工',
    formFactor: '240 mm Unified CNC Power Block',
    signatureSpec: '0-MCU 纯模拟架构 × 双独立隔离绕组',
    tagline: '整机零单片机、零固件、零高频时钟，把电源本底拉回物理热噪声边缘。',
    description:
      '数字与模拟器材共享电源往往是声音浑浊的隐形元凶。Kiku Reference LPSU 采用双独立绕组环形变压器与彻底独立的两路线性稳压域，全机不设任何单片机与固件程序，杜绝一切开关与控制数字串扰，同时以纯模拟硬件比较器实现微秒级过压、过流与过温安全锁断。',
    highlights: [
      '0-MCU / 0-Firmware 纯硬件架构，彻底根除控制数字噪声耦合',
      '双路完全电气隔离独立大电流输出，同步静默驱动解码器与纯甲类耳放',
      '超低纹波与极高工频电源抑制比，显著提升声场立体感与微动态对比度',
      '严苛初次级安规爬电隔离与纯硬件瞬态安全锁断保护',
    ],
    architectureMetrics: [
      { label: '数字污染', value: '0 MCU / 0 固件' },
      { label: '输出通道', value: '双路完全独立隔离' },
      { label: '保护响应', value: '微秒级纯硬件锁断' },
      { label: '工程状态', value: '线电定型完工' },
    ],
    schematicId: 'reference-lpsu',
  },
];

export const CABLE_GALLERY: CableShowcaseItem[] = [
  {
    id: 'firework',
    name: 'Ultimate I · Firework',
    zhCategory: '旗舰头戴 / 耳塞升级线',
    tier: 'ULTIMATE DESIGN APEX',
    image: 'assets/ultimate_firework_sanitized.png',
    alt: 'Ultimate I Firework 三级正交嵌套与纯碳纤维阻尼护网剥层图',
    headline: '三级正交嵌套几何，全长参数化零干涉编织。',
    summary:
      '摒弃拍脑袋的线材玄学，采用子束顺时针、声道束逆时针、总绞顺时针的三级正交嵌套拓扑，外覆密织纯碳纤维机械阻尼护网，在电磁对称、极低回路阻抗与柔顺佩戴手感间求得严格工程平衡。',
    callouts: [
      {
        layer: 'LAYER 01 · 导体几何',
        title: '三级正交对称绞合',
        detail: '多股独立绝缘精绞束逐级反向正交嵌套，消除集肤与邻近效应畸变。',
        depthIndex: 0,
      },
      {
        layer: 'LAYER 02 · 介质与公差',
        title: '十万组蒙特卡洛公差筛选',
        detail: '结合二维静电场有限元收敛求解，严控每米电容与电感分布一致性。',
        depthIndex: 1,
      },
      {
        layer: 'LAYER 03 · 机械阻尼',
        title: '密织纯碳纤维护网',
        detail: '全长参数化三维中心线零碰撞验证，兼顾听诊器抑制与细腻悬垂感。',
        depthIndex: 2,
      },
    ],
  },
  {
    id: 'ultimate-ii',
    name: 'Ultimate II · Reference',
    zhCategory: '旗舰双声道混合介质线',
    tier: 'ULTIMATE DESIGN FLAGSHIP',
    image: 'assets/ultimate_ii_sanitized.png',
    alt: 'Ultimate II 双声道三级嵌套混合介质旗舰线剥层图',
    headline: '混合介质空气隙结构，极低分布电容与通透瞬态。',
    summary:
      '围绕便携旗舰耳塞与高灵敏度头戴耳机打造的轻量化混合介质架构。通过精密空气隙几何排布与连续分叉零中段焊点工艺，大幅降低介质损耗与高频相位拖尾。',
    callouts: [
      {
        layer: 'LAYER 01 · 连续分叉',
        title: '零中段焊点连续走线',
        detail: '从插头至分线端保持导体连续完整，杜绝中间接点阻抗突变。',
        depthIndex: 0,
      },
      {
        layer: 'LAYER 02 · 混合介质',
        title: '低介电常数空气隙排布',
        detail: '精密几何支撑降低有效介电常数，还原真实高频空气感与泛音衰减。',
        depthIndex: 1,
      },
      {
        layer: 'LAYER 03 · 盲听校验',
        title: '双盲统计听觉验证闭环',
        detail: '每代结构定型均引入可重复电参数计量与双盲统计检验，拒绝主观臆断。',
        depthIndex: 2,
      },
    ],
  },
  {
    id: 'penta-shield',
    name: 'Penta-Shield · Interconnect',
    zhCategory: '五层复合屏蔽参考信号线',
    tier: 'SYSTEM REFERENCE LINK',
    image: 'assets/penta_shield_sanitized.png',
    alt: 'Penta-Shield 五层复合屏蔽与空位星绞参考信号线剥层图',
    headline: '五层复合屏蔽 × 空位星绞，锁死系统级微弱模拟信号。',
    summary:
      '专为解码器、纯甲类前级与后级系统互联而生的参考级模拟信号线。通过五层梯度电磁/射频复合屏蔽与特殊空位星绞低容拓扑，在复杂家居与工作室电磁环境中守住漆黑底噪。',
    callouts: [
      {
        layer: 'LAYER 01 · 信号芯线',
        title: '对称空位星绞低容拓扑',
        detail: '几何抵消外部磁通耦合，同时保持极低线间分布电容。',
        depthIndex: 0,
      },
      {
        layer: 'LAYER 02 · 复合屏蔽',
        title: '五层宽频梯度屏蔽矩阵',
        detail: '覆盖低频工频至高频射频干扰频段，构建完整法拉第静电保护。',
        depthIndex: 1,
      },
      {
        layer: 'LAYER 03 · 回流端接',
        title: '精密低阻平衡端接架构',
        detail: '专为三体与大尺寸旗舰分体互联优化，确保信号链端到端阻抗连续。',
        depthIndex: 2,
      },
    ],
  },
];

export const ECOSYSTEM_COPY = {
  eyebrow: '06 / SOFTWARE SOUL & NEXT-GEN HORIZON',
  title: '硬核硬件之上，注入现代软件灵魂与持续演进承诺。',
  softwarePillars: [
    {
      badge: '已完成 · 跨端原生',
      title: '120Hz 原生跨端播控系统',
      detail:
        '彻底告别卡顿陈旧的旧世代套壳。以现代原生客户端引擎实现丝滑 120Hz 响应，聚合高解析无损流媒体、本地曲库与完整硬件信号路径实时回读。',
    },
    {
      badge: '已完成 · 实时内核',
      title: '极简专属实时音频操作系统',
      detail:
        '极致克制的实时音频专用系统，独占核心调度、极低常驻内存开销与同族原生采样直通，配合高精度真峰净空保护，为硬件提供无抖动数字给养。',
    },
    {
      badge: '已完成 · 声学引擎',
      title: '多维空间声学与全景参考监听',
      detail:
        '融合高精度声学建模与无损残差级处理，支持近场空间声场重塑与声学环境补偿，并通过持续 OTA 让每一台已交付设备随时间共同进化。',
    },
  ],
  horizon: {
    badge: 'NEXT-GEN HORIZON · 持续演进',
    title: '不止于已完工的今日矩阵，更面向下一代声学范式。',
    summary:
      '当下的旗舰大尺寸、中尺寸与便携全系解码、纯甲类耳放前级与纯硬件线电已全面完成研发定型。面向未来，我们正在推进更高维度的全分立硬件重构、跨设备协同声场矩阵与新一代参考级电源/放大拓扑——保持克制与神秘，直到下一次物理突破完全成熟。',
    commitments: [
      { label: '当前完成度', value: '全系核心产品线研发定型' },
      { label: '软件承诺', value: '长期持续 OTA 演进' },
      { label: '下一代方向', value: '更深层多角度声学与全栈协同' },
    ],
  },
};

export const SITE_COPY = {
  kiku: 'Kiku Acoustic',
  ultimate: 'Ultimate Design',
  skip: '跳到主要内容',
  navigation: '展区导航',
  openMenu: '展开导航',
  closeMenu: '收起导航',
  tuner: 'Acoustic Theme Tuner',
  closeInspection: '关闭器材详情',
  schematic: '结构轮廓示意',
  copyright: '© 2026 Kiku Acoustic × Ultimate Design',
  backToTop: '回到顶部',
};

export const LAB_COPY = {
  eyebrow: '02 / LIVE DECODING LAB',
  title: '实时多角度解码实验室',
  conventional: 'Conventional Chip Filter',
  kiku: 'Kiku Multi-Angle Causal Core',
  mode: '解码模式',
  angle: '入射角',
  scope: '阶跃响应示波器',
  constellation: '径向相位星座',
  schematic: '原理示意',
  input: '输入阶跃',
  preRinging: '前振铃峰值',
  phaseSpread: '相位偏差 RMS',
  fallback: '示波图展示对称滤波的零时刻前振铃与因果响应。星座图以同一极坐标显示两组角向偏差。',
};

export const HARDWARE_COPY = {
  eyebrow: '03 / HARDWARE MATRIX',
  title: '六款定型硬件',
  filters: '器材类别',
  categories: [
    { id: 'all', label: '全部' },
    { id: 'dac', label: '解码' },
    { id: 'amp', label: '放大' },
    { id: 'power', label: '电源' },
  ] as const,
};

export const RELAY_COPY = {
  eyebrow: '04 / PRECISION RELAY ATTENUATOR',
  title: '128 级精密继电器衰减器',
  instrument: 'Kiku Studio Amp',
  step: '衰减档位',
  minus: '降低一档',
  plus: '提高一档',
  level: '归一化电平',
  schematic: '原理示意',
};

export const CABLE_COPY = {
  eyebrow: '05 / SCIENTIFIC INTERCONNECTS',
  title: 'Ultimate Design 科学线材',
  layers: '结构分层',
};
