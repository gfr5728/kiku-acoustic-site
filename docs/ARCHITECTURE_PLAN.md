# Kiku Acoustic × Ultimate Design | Wave 1 Architecture
WF04-KIKU-SITE-20261213 · 静态品牌展馆 · 桌面 1440×900 / 手机 390×844

## 01 / 技术栈
- Vite + React + TypeScript strict + Tailwind CSS。运行依赖仅 `react`、`react-dom`、`motion`（14.2+，从 `motion/react` 导入）、`lucide-react`。构建依赖为 Vite、React 插件、TypeScript、React 类型、Tailwind CSS 及其 Vite 插件。锁定依赖并提交 lockfile。
- 单页锚点导航，原生按钮、range、dialog 与 CSS Scroll Snap；Canvas 2D 绘制，CSS 3D 负责材质。无后端、路由库、组件库、WebGL 或远程字体请求。`npm run build` 先 typecheck 再产出 `dist/`。
- 版式以器材摄影和留白为主。标题 Instrument Serif / Noto Serif SC，正文 Noto Sans SC，仪表 JetBrains Mono，均设系统回退。桌面内容宽度上限 1440px，手机单列，交互目标 ≥44px。

## 02 / 叙事与交互顺序
1. **浮动 Prism Glass 导航与 Acoustic Theme Tuner**。桌面顶部居中玻璃导航，依次定位理念、实验室、器材、线材、软件。手机用带明示标签的折叠菜单，当前章节使用 `aria-current="location"`。三档主题用原生 radio 与可见标签，默认 Obsidian Gold，存储于本地；系统减少动态设置下即时换色。
2. **Hero Living Acoustic Field**。满幅多角度波场从极暗背景浮现，标题居左，导向实验室的锚点为唯一主操作。标题 420ms 分行揭示，每行相隔 55ms，不等待动画才可点击。底部光束接入信号链。细指针扰动使用阻尼，触屏静置，无需拖动画面。
3. **理念与五段信号链**。用第一性原理、全分立电路与统一 CNC 工业语言交代品牌边界，聚焦电声信号链。依次展示 Source / OS → Scientific Cables → Multi-Angle DAC → Pure Class-A Amp → 0-MCU LPSU，末段绘为独立供电支路并连向受电设备。桌面横向，手机纵向。
   - 以区块进入视口底部至末端经过视口 35% 高度映射进度，按路径累计长度擦亮光束。节点按钮可独立选择，更新同一个说明区与架构高亮，页面滚动不抢占选择和焦点。
4. **Interactive Multi-Angle Decoding Live Lab**。对照 Conventional Chip Filter 与 Kiku Discrete Multi-Angle Causal Core，桌面并列示波器及径向相位星座，手机上下排列并共享刻度。DawnUI 风格实体拨杆切换对照模式，带标签的角度滑杆范围 ±30°、步长 1°。固定零时刻和满幅刻度，突出前振铃与角向汇聚，切换时保留输入条件。图旁常驻「原理示意」，所有坐标归一化。
5. **六款研发定型硬件**。桌面三列，手机单列，按全部 / 解码 / 放大 / 电源筛选。真实净化摄影为首图，经审核的 3D 视图用于细节；无可发布图时用带说明的中性轮廓。卡片以斜入射高光显形，正面为产品名与一项构造特征。
   - **DSD Design Reference** · 旗舰大尺寸 DAC · 双独立时钟、全分立多角度解码、全差分模拟重构。
   - **DSD Design Studio** · 中尺寸参考 DAC · 精密 CNC 机身、多角度硬件解码、桌面三件组合。
   - **DSD Design Mini-Poly** · 便携 DAC · 全层物理电气隔离、恒质心调制。
   - **Kiku Reference Amp** · 旗舰纯甲类耳放前级 · 全分立主通路、平衡前级与耳放一体。
   - **Kiku Studio Amp** · 中尺寸前级耳放 · 四臂分立纯甲类、128 级继电器音控、可换放大级。
   - **Kiku Reference LPSU** · 纯硬件双路线性电源 · 0-MCU、双独立隔离供电域、纯硬件保护。
   - 点击卡片开启 `dialog.showModal()`。桌面右侧面板、手机底部面板，入口变换原点取触发卡中心在面板坐标中的投影并夹紧至边界。提供关闭键、Esc、原生焦点限制、关闭后焦点归位。键盘开启与关闭即时完成。
6. **128-Step Precision Relay Attenuator**。Studio Amp 之后布置带止挡的旋钮，行程 270°，`θ(s)=-135°+270°·s/127`，`s∈{0…127}`。拖动捕获主指针，取最邻近刻度，支持单级按钮、方向键、Home/End。旋钮装饰用 `m=1,k=220,c=30` 弹簧，步进与读数同步提交。
   - 128 单元 dB 点阵点亮第 `s` 格，读数采用明示为示意的 `dB(s)=-0.5(127-s)`。电平条 `target=10^(dB/20)`，`M←M+(target-M)(1-exp(-Δt/0.045))`，以秒计并在误差 <0.001 时吸附到目标。每段响应单调，无视觉过冲。减少动态时直接吸附。
7. **Ultimate Design Scientific Cable Peel Gallery**。Firework → Ultimate II → Penta-Shield，逐件由整线切换到局部层次。桌面用区块进度 `p∈[0,1]` 驱动各图层 `translateY(-p·[0,12,24]px)`，标注与所属图层绑定。手机和减少动态模式用静态图与部位按钮。
   - 三张发布图依次为 `ultimate_firework_sanitized.png`、`ultimate_ii_sanitized.png`、`penta_shield_sanitized.png`。前两件标注经审核的导体几何与机械应力控制；五层屏蔽标注屏蔽层、回路与端接。验证叙事限于电磁仿真、制造公差及双盲方法。
8. **Modern Software Ecosystem & Next-Gen Horizon**。先呈现研发定型的原生跨端播控、120Hz 界面体验、实时音频与多维空间声学，再以一张低光视图收束到下一代多角度解码、协同声场与参考级分立拓扑。进度标为「持续演进」，无日期承诺。
9. **Minimal Museum Colophon**。两个品牌署名、章节索引、版权与回到顶部。全站零联系表单、零邮箱输入、零报价。

## 03 / Prism Glass 令牌与表面
根节点 `:root` 默认 Gold，`[data-theme="gold"|"amber"|"silver"]` 仅覆盖五个 palette 色值。下表为依次映射至 `--anchor`、`--primary`、`--accent`、`--soft`、`--highlight` 的值。

| 模式 | Anchor | Primary | Accent | Soft | Highlight |
| --- | --- | --- | --- | --- | --- |
| Obsidian Gold | #060709 | #382910 | #D4AF37 | #B9A778 | #F3D98B |
| Class-A Amber | #090706 | #3D2114 | #E8924F | #BD8C72 | #FFB978 |
| Reference Silver | #06080C | #203248 | #A9C4DE | #91A6BD | #E2EFFC |

- 下列 `mix(a,p,b)` 展开为 `color-mix(in srgb, a p%, b)`。`--canvas=--anchor`，`--ambient=mix(--primary,72,transparent)`，`--ink=#F4F1EA`，`--muted=mix(--ink,72,--anchor)`，`--focus=--highlight`。
- `--glass-fill=mix(--anchor,76,--primary)`，`--glass-veil=mix(--glass-fill,84,transparent)`，`--glass-edge=mix(--soft,28,transparent)`，`--glass-rim=mix(--highlight,30,transparent)`，`--glass-sheen=mix(--highlight,22,transparent)`，`--glass-caustic=mix(--accent,16,transparent)`。
- `--glass-blur=14px`，`--glass-saturation=135%`，`--glass-radius=24px`，`--glass-shadow=0 16px 40px rgb(0 0 0 / .46), inset 0 1px 0 var(--glass-rim)`。应用 1px edge 边线及固定 shadow；仅浮动导航和抽屉用 backdrop-filter，移动降至 8px，无支持直接用 fill。
- 卡片底色 `linear-gradient(155deg,var(--glass-fill),var(--canvas))`。遮罩内叠加 `radial-gradient(ellipse at 50% 40%,var(--glass-sheen),transparent 60%)` 与 `linear-gradient(125deg,transparent 34%,var(--glass-caustic) 51%,transparent 68%)`，装饰层禁用指针事件。
- 细指针卡内坐标归一化为 `x,y∈[-1,1]`。阻尼插值后直接设置卡片 `perspective(900px) rotateX(-4y deg) rotateY(5x deg)`；高光层位移 `(14x,10y)px`。文字保持可读，离开后回中，手机静态。
- 五个原色均用 `@property` 注册为继承的 `<color>`，初值取 Gold。根上显式过渡这五项，220ms `ease`。共享帧调度仅在换色过程中每帧读取一次根的计算色值，供两个 Canvas 使用。旧浏览器及减少动态设置可立即更新。
- 数据映射为 `--trace-reference=--soft`、`--trace-kiku=--highlight`、`--trace-vector=--accent`、`--trace-grid=mix(--soft,18,transparent)`。并用实线 / 虚线、标签与点形标明模式。

## 04 / Canvas 数学与帧预算
- 共用 `clamp` 与可见性调度器。CSS 尺寸 `W,H`，实际缓冲乘 `min(devicePixelRatio,2)`。只对可见且前台的动画画布调度，最高 60fps，`Δt=min(实际秒差,0.033)`。尺寸、主题和控件变化触发按需重绘；减少动态时冻结时间并保留控件反馈。无 Canvas 时展示等价静态图和文字。
- **Hero**。令 `L=min(W,H)`，`q=((x-W/2)/L,(y-H/2)/L)`。指针平滑位置 `p` 与速度 `v` 初始为零，目标 `r` 与 `q` 同坐标系并截到 ±0.5。半隐式积分 `v+=Δt·(120(r-p)-20v); p+=Δt·v`，离场时 `r=0`。
- 对 `j=0…5`，`θj=jπ/6−π/3`，`uj=(cosθj,sinθj)`。场值 `F(q,t)=Σ wj·sin(2π[(1.7+0.29j)(uj·q)−(0.10+0.025j)t]+0.5j+0.85exp(−||q−p||²/0.10)(uj·p))`，其中 `w=(.28,.22,.17,.14,.11,.08)`。
- 绘制 `i=0…30`、`m=0…128` 的折线，`x=mW/128, y0=H(.16+.69i/30), y=y0+.07L·F(q(x,y0),t)·sin(πm/128)`。线宽 1px，颜色在 accent 与 highlight 之间按 `i/30` 插值，透明度 `.10+.26sin(πi/30)`。手机采 17 条线、每线 65 点覆盖同一坐标域。
- **Lab 示波器**。固定离散轴 `n=-64…128`、幅轴 `[-.15,1.15]`，输入 `u[n]=1(n≥0)`。常规对照 `h[k]=0.23 sinc(0.23k)(0.5+0.5cos(πk/32))`，`|k|≤32`，其余为 0，`sinc(x)=sin(πx)/(πx), sinc(0)=1`。归一化 `h←h/Σh`，预计算 `yC[n]=Σh[k]u[n−k]`。
- 因果示意 `yK[n]=0`（`n<0`），其余 `1−exp(−(n+1)/3.5)`。两图叠加输入细线与 `n=0` 竖线，保留固定增益。读头游标 `nCursor=-64+floor(193·frac(t/4))`，停在画面外时不推进。角度只作用于星座，便于固定瞬态比较。
- **Lab 星座**。角度控制 `α=s·π/180`，`s∈[-30,30]`。`j=0…7, φj=jπ/4, β=2π·frac(t/4)`，常规 `aCj=.70+.09cosφj`，`eCj=.42sin(φj+α)+.16sin(2φj+β)`；因果 `aKj=.72+.02cosφj`，`eKj=.045sin(φj+α)+.012sin(2φj+β)`。
- 两组对同一极坐标基准绘制 `zMj=(aMj cos(α+eMj),aMj sin(α+eMj))` 和均值 `ΣzMj/8`，半径 `R=.42min(W,H)`，像素 `(cx+R·Re z,cy−R·Im z)`。圆点与空心菱形区分两组，主向量由原点连至均值。模型参数只定义演示形态。

## 05 / Wave 1 文件归属
| 责任 | 文件 |
| --- | --- |
| Claude Code · 构建与组装 | `package.json`、`package-lock.json`、`index.html`、`vite.config.ts`、`tsconfig.json`、`src/main.tsx`、`src/App.tsx` |
| Claude Code · 设计系统与入口 | `src/styles/base.css`、`src/styles/prism.css`、`src/components/PrismNav.tsx` |
| Claude Code · 叙事与仪表 | `src/sections/Hero.tsx`、`SignalHighway.tsx`、`LiveLab.tsx`、`HardwareMatrix.tsx`、`RelayAttenuator.tsx`、`CableGallery.tsx`、`Ecosystem.tsx`、`Colophon.tsx`（各文件均在 `src/sections/`） |
| Claude Code · 渲染与入口 | `src/canvas/frameClock.ts`、`src/canvas/heroField.ts`、`src/canvas/labModel.ts`、`src/components/InspectionDrawer.tsx` |
| Antigravity · 发布素材与独立评审 | `src/content/catalog.ts`、`public/assets/`、`docs/WAVE1_REVIEW.md` |
| Codex · 蓝图与交接边界 | `docs/ARCHITECTURE_PLAN.md` |

## 06 / Emil 动效约束与验收
- `--ease-out: cubic-bezier(0.23,1,0.32,1)` 用于入退场，`--ease-in-out: cubic-bezier(0.77,0,0.175,1)` 用于位移和形变，抽屉 280ms 使用 `--ease-drawer: cubic-bezier(0.32,0.72,0,1)`。悬停与色彩用 `ease`，恒速进度用 `linear`。
- 按压 160ms 且 `:active` 缩放至 .97，小浮层 160ms，下拉 180ms，常规 UI <300ms。入场从 .95 与透明度 0 开始。禁用慢入曲线、零缩放及全属性过渡。只列出实际更新的属性；位置优先 transform、显隐优先 opacity，遮罩可用 clip-path。
- 高频操作即时，键盘发起的交互即时，装饰弹簧可中途反向。悬停位移只启用于 `(hover: hover) and (pointer: fine)`。减少动态时停用视差、倾斜、位移入场与自主循环，保留必要状态显隐。滚动不劫持，拖动只捕获首个指针。
- Gate 1 / 构建及类型检查通过。Gate 2 / 按任务合同扫描源码、产物与蓝图；素材发布前人工检查可见铭牌、丝印、文件名及元数据。
- Gate 3 / Chromium 两尺寸截图，核验零控制台错误、零失效图片、零横向溢出。逐项验证主题、五段节点、实验室角度与模式、抽屉焦点、旋钮首尾与过冲、线材标注、减少动态与画布暂停。
- Gate 4 / Antigravity 以 Before / After / Why 独立评审源码与截图；P0/P1 进入 Wave 2，复验通过再签核。
