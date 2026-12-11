export const PROFILE = {
  name: '李治衡',
  wordmark: 'YuGeneral',
  role: '3D 设计师与 AIGC 视觉创作者',
  roleShort: '3D 设计师 / Blender / AIGC',
  location: '山西临汾',
  phone: '+86 18734785918',
  email: 'yu512447075@gmail.com',
  portfolioUrl: 'https://yugeneral.pages.dev',
  availability: '开放全职 / 商业项目合作',
  bioParagraphs: [
    '以 Blender 全流程为核心，覆盖商业产品建模渲染、Cycles 灯光材质、道具与镜头动画及 Substance 3D Painter PBR 贴图制作，具备团队动画短片主力资产承接与独立成片交付能力。',
    '结合 LibTV、ChatGPT 与 Gemini 构建 AIGC 视觉工作流，高效跑通原创 IP 设定、多风格一致性延展及 KV 与实体周边衍生落地，持续探索三维工业管线与 AI 视觉的融合表达。',
  ],
  metadata: [
    { label: '常驻', value: '山西 · 临汾' },
    { label: '职责', value: '3D 建模渲染 / 镜头动画 / AIGC 视觉' },
    { label: '背景', value: '太原科技大学（2024 届）· Blender 全流程专项实战' },
    { label: '工具', value: 'Blender / Substance 3D Painter / MD / LibTV' },
  ],
};

export const ADVANTAGES = [
  {
    index: '01',
    title: 'Blender 全流程',
    role: '主力管线 · 建模 / Cycles / K 帧',
    summary: '商业产品与场景建模、规范 UV 拆分、节点材质编辑、Cycles 布光及镜头动画。',
  },
  {
    index: '02',
    title: 'Substance 3D Painter',
    role: 'PBR 贴图 · 烘焙与质感绘制',
    summary: '高中低模法线 / AO 烘焙与多层材质细节绘制，输出完整标准 PBR 贴图集。',
  },
  {
    index: '03',
    title: 'Marvelous Designer',
    role: '布料模拟 · 物理褶皱解算',
    summary: '服装版片搭建、物理模拟解算，以及布料资产导出至 Blender 的流程衔接。',
  },
  {
    index: '04',
    title: 'AIGC 视觉管线',
    role: 'LibTV · ChatGPT · Gemini',
    summary: '提示词工程、原创 IP 孵化、多风格特征一致性控制及 KV 与周边衍生生成。',
  },
];

export const PROJECT_FILTERS = [
  '全部',
  '3D 动画',
  '商业产品',
  'PBR / 节点',
  '风格化 / AIGC',
  'AI贴图与模型修复案例',
  '角色动画尝试',
];

const AI_GALLERY = Array.from({ length: 21 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    src: `/works/ai/page-${num}.jpg`,
    caption: `鱼喵喵 IP 全案展示 · 第 ${idx + 1} 页`,
  };
});

export const PROJECTS = [
  {
    id: 'nintendo-3d-short',
    index: '01',
    filter: '3D 动画',
    title: '任天堂风格 3D 动画短片',
    category: '团队协作 · 结业毕设',
    role: '主力资产 / Cycles 布光 / 道具与运镜动画',
    format: '1080P 3D 动画成片 · 00:39',
    tools: 'Blender · Cycles',
    badge: '动画成片',
    image: '/works/videos/work-1-cover.jpg',
    video: '/works/videos/work-1.mp4',
    highlight:
      '承担全片约 70% 核心资产与复古电玩场景搭建，独立完成关键片段道具与运镜 K 帧及全片高饱和风格化 Cycles 布光。',
    details: [
      {
        label: '资产建模与场景整合',
        desc: '围绕复古任天堂游戏机与霓虹游戏厅搭建高细节硬表面与体素模块资产，保障多镜头切换的视觉统一性。',
      },
      {
        label: '材质与 Cycles 布光',
        desc: '通过 Blender 节点系统调校高亮塑料、半透明霓虹灯管与玻璃质感，呈现明快鲜活的玩具级游戏画面。',
      },
      {
        label: '道具与镜头动画',
        desc: '独立负责方块堆叠、主机运转与流畅推拉运镜 K 帧，优化动画曲线节奏，完成动态编排到成片渲染闭环。',
      },
    ],
  },
  {
    id: 'canyon-bike-commercial',
    index: '02',
    filter: '3D 动画',
    title: 'Canyon 自行车商业产品宣传动画',
    category: '个人作品 · 产品动画',
    role: '机械建模 / 场景布光 / 商业运镜渲染',
    format: '1080P 商业产品动画 · 00:15',
    tools: 'Blender 全流程 · Cycles',
    badge: '商业动画',
    image: '/works/videos/work-2-cover.jpg',
    video: '/works/videos/work-2.mp4',
    highlight:
      '围绕 Canyon 山地车碳纤维车架与机械传动结构进行高还原度三维表现，结合岩地倒影场景与凌厉运镜交付商业级宣传短片。',
    details: [
      {
        label: '高还原度机械建模',
        desc: '精细构建车架避震连杆、花鼓辐条、外胎胎纹与金属碟刹，保持工业级结构比例与硬表面拓扑整洁度。',
      },
      {
        label: '商业暗调布光与地形氛围',
        desc: '以冷峻轮廓光勾勒碳纤维哑光曲面，结合青苔岩石地台与水面镜面反射强化户外越野力量感。',
      },
      {
        label: '动感运镜与字体排版节奏',
        desc: '衔接微距特写、车身侧移与大景定版，配合立体大字动效节奏交付可直接用于商业展示的成片。',
      },
    ],
  },
  {
    id: 'mechanical-watch-animation',
    index: '03',
    filter: '3D 动画',
    title: '精密机械腕表机芯拆解动画',
    category: '个人作品 · 精密工业动画',
    role: '齿轮结构建模 / 爆炸拆解动画 / 金属光影',
    format: '1080P 精密机械动画 · 00:17',
    tools: 'Blender · Cycles',
    badge: '机械动画',
    image: '/works/videos/work-3-cover.jpg',
    video: '/works/videos/work-3.mp4',
    highlight:
      '对机械腕表复杂轮系、游丝摆轮、红宝石轴承与拉丝表壳进行高精度拆解建模，通过精密咬合动画展现微观机械美学。',
    details: [
      {
        label: '精密零部件与轮系装配',
        desc: '按真实机械表机芯层级搭建大小齿轮、夹板、螺丝与游丝组件，确保特写镜头下无穿插且细节扎实。',
      },
      {
        label: '拉丝精钢与红宝石 PBR 质感',
        desc: '结合各向异性金属拉丝、抛光倒角与高折射红宝石轴承着色器，在微距景深下呈现出奢侈品级高级质感。',
      },
    ],
  },
  {
    id: 'aigc-fish-meow-ip',
    index: '04',
    filter: '风格化 / AIGC',
    title: '原创 IP「鱼喵喵」AIGC 孵化与衍生全案',
    category: '个人项目 · AIGC 原创 IP',
    role: 'IP 设定 / 多风格一致 / KV 与周边衍生',
    format: '完整 IP 提案 · 21 页视觉画册',
    tools: 'LibTV · ChatGPT · Gemini',
    badge: '21 页全案',
    image: '/works/ai/cover.jpg',
    galleryLayout: 'book',
    gallery: AI_GALLERY,
    highlight:
      '融合猫咪与鱼尾特征的原创潮玩 IP「FISH MEOW MEOW 鱼喵喵」，运用大模型与 AIGC 管线实现多角色、多形态高度一致的商业衍生落地。',
    details: [
      {
        label: 'IP 角色世界观与多风格一致性',
        desc: '借助 ChatGPT 与 Gemini 构建完整角色设定与提示词矩阵，通过 LibTV 精准控制毛绒、潮玩盲盒与插画风格特征统一。',
      },
      {
        label: '商业 KV、表情包与实体周边落地',
        desc: '完整输出 21 页 IP 提案画册，涵盖三视图、情绪表情、主视觉海报以及毛绒挂件、礼盒与潮流周边效果图。',
      },
    ],
  },
  {
    id: 'ai-to-3d-pipeline',
    index: '05',
    filter: 'AI贴图与模型修复案例',
    title: 'AI → 3D 资产 · AI模型修复案例',
    category: 'AIGC × 3D 资产修复',
    role: 'AI 生成几何 / 高低模拓扑 / Ucupaint 贴图修复',
    format: '4 步完整流程 · 含 360° 交互查看器',
    tools: 'Hyper3D Rodin · Blender · Ucupaint',
    badge: 'AI→3D · 360°',
    image: '/works/ai-to-3d/cat-hyper3d.webp',
    viewer360Url: '/works/ai-to-3d/model-360.html',
    highlight:
      '将原创 IP「鱼喵喵」从二维设定图完整转化为可投入实际生产的规范三维资产：涵盖 Hyper3D 基础模型生成、Blender 四边面高低模重构与 Ucupaint 插件 PBR 贴图重绘修复。',
    details: [
      {
        label: 'Hyper3D 生成与 Blender 拓扑重构',
        desc: '通过 Hyper3D Rodin Gen-2.5 快速产出高精度基础几何，再于 Blender 中清理并重建规范四边面低模，完整保留高模细节供法线 / AO 烘焙。',
      },
      {
        label: 'Ucupaint 插件贴图修复',
        desc: '在 Blender 中借助 Ucupaint 插件逐层重绘与修补 AI 贴图的接缝、错位及光影烘死问题，还原服装、背包与织带的标准 PBR 材质表现。',
      },
    ],
    pipelineSteps: [
      {
        no: '01',
        type: 'single',
        title: 'AI 生成基础模型',
        desc: '以 IP 设定图为输入，使用 Hyper3D Rodin 生成高精度基础几何，并选择四边面精美拓扑输出，为后续编辑打好基础。',
        tags: 'Hyper3D Rodin · Gen-2.5',
        image: '/works/ai-to-3d/cat-hyper3d.webp',
        caption: 'Hyper3D Rodin 基础几何生成与四边面拓扑设置',
      },
      {
        no: '02',
        type: 'compare',
        title: '拓扑整理 · 高低模',
        desc: '在 Blender 中清理并重建布线，得到便于 UV 拆分与烘焙的低模，同时保留高模细节用于法线 / AO 烘焙。拖动滑块实时对比高模与低模布线。',
        tags: 'Blender · Retopology',
        leftImage: '/works/ai-to-3d/cat-high.webp',
        leftLabel: '高模 High',
        rightImage: '/works/ai-to-3d/cat-low.webp',
        rightLabel: '低模 Wireframe',
      },
      {
        no: '03',
        type: 'pbr-fix',
        title: 'Ucupaint 插件贴图修复',
        desc: '高低模烘焙后在 Blender 中使用 Ucupaint 插件逐层重绘材质层，修复 AI 贴图的接缝、错位与光影烘死问题，还原服装、背包与织带的结构细节。',
        tags: 'Blender · Ucupaint · PBR',
        fixImage: '/works/ai-to-3d/cat-fix.webp',
        fixCaption: 'AI 原始贴图（修复前）vs Ucupaint 插件修复 PBR（修复后）对比',
      },
      {
        no: '04',
        type: 'viewer360',
        title: '360° 通道对比',
        desc: '自制交互查看器：拖动旋转视角，逐通道（PBR / Color / Metallic / Roughness / Normal）对比修复前后的贴图质量。',
        tags: 'HTML · 交互展示',
        poster: '/works/ai-to-3d/cat-fix.webp',
        viewerUrl: '/works/ai-to-3d/model-360.html',
      },
    ],
    gallery: [
      { src: '/works/ai-to-3d/cat-hyper3d.webp', caption: '01 · Hyper3D Rodin 基础几何生成界面' },
      { src: '/works/ai-to-3d/cat-high.webp', caption: '02 · Blender 高模细节视图' },
      { src: '/works/ai-to-3d/cat-low.webp', caption: '02 · Blender 重拓扑四边面低模线框' },
      { src: '/works/ai-to-3d/cat-fix.webp', caption: '03 · Ucupaint 插件贴图修复前后对比' },
    ],
  },
  {
    id: 'apple-vision-pro-stills',
    index: '06',
    filter: '商业产品',
    title: 'Apple Vision Pro 商业产品棚拍静帧',
    category: '个人作品 · 商业静帧',
    role: '曲面建模 / 编织纹理 / 暖调棚拍布光',
    format: '多角度静帧 · 4 张高清成图',
    tools: 'Blender · Cycles',
    badge: '4 张静帧',
    image: '/works/visionpro/cover.jpg',
    isPortraitCover: true,
    gallery: [
      { src: '/works/visionpro/cover.jpg', caption: '竖版主视觉封面 · 暖光轮廓与编织头带质感' },
      { src: '/works/visionpro/landscape.jpg', caption: '横版产品全景 · 前盖曲面玻璃与铝合金中框' },
      { src: '/works/visionpro/side.jpg', caption: '侧视细节 · 旋钮滚花、声学绑带与针织肌理' },
      { src: '/works/visionpro/top.jpg', caption: '俯视结构 · 顶置按键与流线型机身比例' },
    ],
    highlight:
      '围绕 Apple Vision Pro 标志性的弧面层压玻璃、阳极氧化铝框与针织头带进行高精度建模与影棚光影还原。',
    details: [
      {
        label: '复杂曲面与细微工艺建模',
        desc: '精准拿捏玻璃前盖与金属中框的连续曲率过渡、微孔扬声器阵列及数码表冠细节，保持工业级准确度。',
      },
      {
        label: '织物位移与暖琥珀棚拍氛围',
        desc: '使用高精度编织法线/置换贴图还原 Solo Knit Band 纹理，搭配暗底暖橙色轮廓光烘托高级科技感。',
      },
    ],
  },
  {
    id: 'ono-retro-gamepad',
    index: '07',
    filter: '商业产品',
    title: 'ONO 复古游戏手柄商业产品渲染',
    category: '个人作品 · 商业静帧',
    role: '硬表面建模 / 材质配色 / 商业棚拍渲染',
    format: '多角度静帧 · 5 张系列成图',
    tools: 'Blender · Cycles',
    badge: '5 张静帧',
    image: '/works/gamepad/cover.jpg',
    isPortraitCover: true,
    gallery: [
      { src: '/works/gamepad/cover.jpg', caption: '主视觉封面 · ONO 复古掌机手柄双色碰撞' },
      { src: '/works/gamepad/view-1.jpg', caption: '视角 01 · 正面按键布局与磨砂表面细节' },
      { src: '/works/gamepad/view-3.jpg', caption: '视角 02 · 侧边握持弧线与肩键倒角' },
      { src: '/works/gamepad/view-4.jpg', caption: '视角 03 · 按键特写与微颗粒塑料质感' },
      { src: '/works/gamepad/view-5.jpg', caption: '视角 04 · 整体工业比例与影棚柔和投影' },
    ],
    highlight:
      '针对复古极简游戏手柄打造的一套高质感商业产品静帧，重点打磨柔和哑光 ABS 塑料、透明按钮与精致倒角高光。',
    details: [
      {
        label: '圆润硬表面与按键接缝控制',
        desc: '通过合理布线与微小接缝凹槽还原真实注塑模具分型质感，让机身轮廓在柔光下顺滑过渡。',
      },
      {
        label: '极简商业视觉与色块对比',
        desc: '通过克制的影棚柔光箱布置与干净构图，突出机身哑光颗粒质感与高辨识度点缀色。',
      },
    ],
  },
  {
    id: 'power-cube-gan-plug',
    index: '08',
    filter: '商业产品',
    title: 'POWER CUBE GaN 氮化镓插头产品渲染',
    category: '个人作品 · 产品静帧',
    role: '工业建模 / 接口细节 / 棚拍光影表现',
    format: '多角度静帧 · 4 张系列成图',
    tools: 'Blender · Cycles',
    badge: '4 张静帧',
    image: '/works/plug/cover.jpg',
    isPortraitCover: true,
    gallery: [
      { src: '/works/plug/cover.jpg', caption: '主视觉封面 · POWER CUBE 氮化镓充电头' },
      { src: '/works/plug/view-1.jpg', caption: '多角度展示 01 · Type-C 接口与激光丝印细节' },
      { src: '/works/plug/view-2.jpg', caption: '多角度展示 02 · 折叠插脚与金属电镀反射' },
      { src: '/works/plug/view-3.jpg', caption: '多角度展示 03 · 哑光外壳与渐变氛围打光' },
    ],
    highlight:
      '对 GaN 氮化镓快充插头进行精细工业建模与材质还原，呈现哑光阻燃外壳、金属插脚与接口丝印的细腻层次。',
    details: [
      {
        label: '高精度接口与表面丝印细节',
        desc: '真实还原 USB-C/A 内部金属触点、面板字符丝印与细微 R 角倒角，经得起微距审视。',
      },
      {
        label: '商业级明暗过渡布光',
        desc: '使用柔和渐变顶光与边缘补光刻画机身立面体块，让极简 3C 硬件更具高级工业设计感。',
      },
    ],
  },
  {
    id: 'sp-tactical-pistol',
    index: '09',
    filter: 'PBR / 节点',
    title: 'SWAT 科幻战术手枪 PBR 材质贴图',
    category: '专项实战 · 贴图管线',
    role: '高低模烘焙 / 多层做旧磨损 / PBR 贴图',
    format: '武器资产渲染 · 3 张实拍与 SP 展示',
    tools: 'Substance 3D Painter · Blender',
    badge: 'PBR 贴图',
    image: '/works/sp-gun/cover.jpg',
    gallery: [
      { src: '/works/sp-gun/cover.jpg', caption: '主视觉渲染 · 科幻战术手枪金属涂层与做旧细节' },
      { src: '/works/sp-gun/render-07.jpg', caption: '多角度渲染 · 导轨机械结构与粗糙度光影对比' },
      { src: '/works/sp-gun/sp-showcase.jpg', caption: 'Substance 3D Painter 贴图制作与全视图展示' },
    ],
    highlight:
      '覆盖完整游戏级武器资产烘焙与 Substance 3D Painter 多层做旧流程，精准呈现战术涂层、边缘掉漆、油污与防滑握把纹理。',
    details: [
      {
        label: '高低模法线与 AO 烘焙',
        desc: '规范展开 UV 并完成法线、曲率、AO 与厚度贴图烘焙，在精简拓扑上保留凌厉的硬表面机械倒角。',
      },
      {
        label: '多层程序化做旧与手绘遮罩',
        desc: '叠加金属氧化、边缘露底漆、战损划痕、丝印编号与指纹粗糙度变化，无缝对接 Blender Cycles 渲染。',
      },
    ],
  },
  {
    id: 'rigging-driver-keyframe',
    index: '10',
    filter: '角色动画尝试',
    title: '表达式驱动与角色骨骼动画 K 帧尝试',
    category: '个人实验 · 绑定与动画',
    role: '表达式驱动 / 角色骨骼绑定 / 动作 K 帧',
    format: '3 段动态演示短片',
    tools: 'Blender · Drivers · Rigging',
    image: '/works/rigging/clip-1-cover.jpg',
    video: '/works/rigging/clip-1.mp4',
    videoGalleryTitle: '更多动态与绑定演示',
    videoGallery: [
      {
        src: '/works/rigging/clip-2.mp4',
        poster: '/works/rigging/clip-2-cover.jpg',
        caption: '01 · 表达式驱动与循环奔跑场景（救护车颠簸、车轮转速与地面位移联动）',
      },
      {
        src: '/works/rigging/clip-3.mp4',
        poster: '/works/rigging/clip-3-cover.jpg',
        caption: '02 · 角色全身骨骼绑定与循环动作 K 帧（IK 控制与耳部跟随动态）',
      },
    ],
    highlight:
      '探索 Blender 表达式驱动（Drivers）自动化联动与角色骨骼绑定 K 帧流程：包含弹簧跳台跳跃与粒子反馈、救护车追逐场景的程序化驱动循环，以及角色全身 IK 骨骼绑定与奔跑/行走动态测试。',
    details: [
      {
        label: '角色动作节奏与弹跳 K 帧',
        desc: '结合预备动作、弹簧蓄力压缩、滞空姿态与落点粒子反馈，打磨生动轻快的卡通角色跳跃曲线。',
      },
      {
        label: '表达式驱动与骨骼绑定联动',
        desc: '通过数学表达式驱动车轮旋转、车身律动与循环场景位移，配合全身骨骼 IK 控制器完成流畅的角色循环动作测试。',
      },
    ],
  },
  {
    id: 'geonodes-nike-displacement',
    index: '11',
    filter: 'PBR / 节点',
    title: 'Nike 球鞋几何节点随机位移动画',
    category: '个人实验 · 程序化节点',
    role: 'Geometry Nodes 驱动 / 气球字体 / 动态灯光',
    format: '1080P 几何节点动态短片 · 00:08',
    tools: 'Blender Geometry Nodes · Cycles',
    badge: '节点动画',
    image: '/works/geonodes/cover.jpg',
    video: '/works/geonodes/nike-displacement.mp4',
    highlight:
      '利用 Blender Geometry Nodes 构建程序化随机位移与悬浮力场，搭配金属充气字母、黑金球鞋皮革与动态鞋带呈现潮流商业视觉。',
    details: [
      {
        label: 'Geometry Nodes 程序化位移控制',
        desc: '以噪波场与衰减权重驱动周边元素产生自然错落的弹性位移与呼吸感浮动，支持参数化快速迭代。',
      },
      {
        label: '黑金皮革与金属气球材质碰撞',
        desc: '精细调校球鞋荔枝纹皮革、缝线细节以及高反光镀铬充气字母褶皱，营造极具张力的潮流广告视觉。',
      },
    ],
  },
  {
    id: 'compositor-pixel-shop',
    index: '12',
    filter: '风格化 / AIGC',
    title: '合成器像素风 · 日式街角商店',
    category: '风格化实验 · Blender 合成器',
    role: '合成器像素化节点 / 轮廓描边 / 动态镜头',
    format: '竖版风格化短片 · 00:08',
    tools: 'Blender Compositor · NPR',
    badge: '像素短片',
    image: '/works/npr-pixel/pixel-shop-cover.jpg',
    video: '/works/npr-pixel/pixel-shop.mp4',
    isPortraitCover: true,
    isPortraitVideo: true,
    galleryTitle: '白膜渲染图展示',
    gallery: [
      {
        src: '/works/npr-pixel/pixel-shop-clay.png',
        caption: '三维场景白模 · 日式街角商店结构与线框细节',
      },
    ],
    highlight:
      '通过 Blender 合成器节点将三维招财猫日式街角商店与电车实时转为细腻复古像素画风，兼具三维空间运镜与 2D 像素艺术韵味。',
    details: [
      {
        label: 'Blender 合成器实时像素化管线',
        desc: '搭建分辨率量化、色阶映射与边缘轮廓检测节点组，让完整三维场景在渲染阶段直接输出稳定不闪烁的像素画面。',
      },
      {
        label: '高密度微缩日式街景设计',
        desc: '精细组合招财猫招牌、粉瓦屋顶、复古电车与电线杆细节，以暖陶色调呈现治愈感十足的微缩世界。',
      },
    ],
  },
  {
    id: 'npr-bottle-world',
    index: '13',
    filter: '风格化 / AIGC',
    title: '三渲二 · 手绘描边与蜡笔「瓶中世界」',
    category: '风格化实验 · NPR 三渲二',
    role: '非真实感着色器 / 蜡笔笔触 / 赛璐璐光影',
    format: '三渲二风格化插画静帧',
    tools: 'Blender NPR · Grease Pencil',
    badge: '三渲二',
    image: '/works/npr-pixel/bottle-world.jpg',
    isPortraitCover: true,
    galleryTitle: '白膜渲染图展示',
    gallery: [
      {
        src: '/works/npr-pixel/bottle-world-clay.jpg',
        caption: '三维场景白模 · 模型结构与描边轮廓展示',
      },
    ],
    highlight:
      '在 Blender 中通过三渲二着色器与手绘蜡笔笔触模拟绘本插画质感，打造通透玻璃瓶内星之卡比主题的梦幻微缩世界。',
    details: [
      {
        label: '手绘描边与蜡笔肌理着色器',
        desc: '结合 Shader to RGB 色阶控制与程序化纸纹、蜡笔笔触扰动，打破三维平滑边界，还原温暖手绘插画气息。',
      },
      {
        label: '瓶中微缩生态构图',
        desc: '融合通透玻璃高光轮廓与内部柔暖赛璐璐光照，在立体空间感与平面绘本美感之间取得自然平衡。',
      },
    ],
  },
];
