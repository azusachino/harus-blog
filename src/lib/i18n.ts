export type Locale = 'en' | 'zh' | 'ja';

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALES: readonly Locale[] = ['en', 'zh', 'ja'] as const;
export const NON_DEFAULT_LOCALES: readonly Exclude<Locale, 'en'>[] = ['zh', 'ja'] as const;

export const LOCALE_META: Record<
  Locale,
  {
    label: string;
    shortLabel: string;
    htmlLang: string;
    giscusLang: string;
    ogLocale: string;
    dateLocale: string;
  }
> = {
  en: {
    label: 'English',
    shortLabel: 'EN',
    htmlLang: 'en',
    giscusLang: 'en',
    ogLocale: 'en_US',
    dateLocale: 'en-US',
  },
  zh: {
    label: '中文',
    shortLabel: '中文',
    htmlLang: 'zh-CN',
    giscusLang: 'zh-CN',
    ogLocale: 'zh_CN',
    dateLocale: 'zh-CN',
  },
  ja: {
    label: '日本語',
    shortLabel: '日本語',
    htmlLang: 'ja',
    giscusLang: 'ja',
    ogLocale: 'ja_JP',
    dateLocale: 'ja-JP',
  },
};

export function isLocale(value: string | undefined): value is Locale {
  return value === 'en' || value === 'zh' || value === 'ja';
}

export function normalizePostLang(lang: string | undefined): Locale {
  if (!lang) return 'en';
  const lower = lang.toLowerCase();
  if (lower.startsWith('zh')) return 'zh';
  if (lower.startsWith('ja') || lower.startsWith('jp')) return 'ja';
  return 'en';
}

export function stripLocalePrefix(pathname: string): { locale: Locale; path: string } {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  for (const loc of NON_DEFAULT_LOCALES) {
    const prefix = `/${loc}`;
    if (normalized === prefix || normalized === `${prefix}/`) {
      return { locale: loc, path: '/' };
    }
    if (normalized.startsWith(`${prefix}/`)) {
      return { locale: loc, path: normalized.slice(prefix.length) };
    }
  }
  return { locale: DEFAULT_LOCALE, path: normalized };
}

export function localeFromPathname(pathname: string): Locale {
  return stripLocalePrefix(pathname).locale;
}

export function localePath(path: string, locale: Locale): string {
  if (!path || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const { path: clean } = stripLocalePrefix(path);
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}/` : `/${locale}${clean}`;
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const { path } = stripLocalePrefix(pathname);
  return localePath(path, targetLocale);
}

export interface UiCopy {
  nav: {
    home: string;
    tech: string;
    series: string;
    journal: string;
    life: string;
    travel: string;
    currently: string;
    about: string;
    cv: string;
  };
  header: {
    mainNav: string;
    searchLabel: string;
    searchTitle: string;
    themeToggle: string;
    languageLabel: string;
  };
  footer: {
    elsewhere: string;
    travel: string;
    tags: string;
    cv: string;
    rss: string;
    credit: string;
  };
  home: {
    title: string;
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    tagline: string;
    newRelease: string;
    onRepeat: string;
    currently: string;
  };
  sections: {
    tech: { name: string; lead: string };
    journal: { name: string; lead: string };
    life: { name: string; lead: string };
    allPosts: string;
    archive: string;
    categories: string;
    postsCount: (n: number) => string;
  };
  series: {
    title: string;
    eyebrow: string;
    lead: string;
    all: string;
    chapterLabel: string;
    tracksCount: (n: number) => string;
    backToSeries: string;
    more: { title: string; subtitle: string };
    shelves: Record<string, { title: string; subtitle: string }>;
    descriptions: Record<string, string>;
  };
  article: {
    updated: string;
    onThisPage: string;
    previousTrack: string;
    nextTrack: string;
    comments: string;
    fallbackNotice: (originalLocale: Locale) => string;
    moreNav: string;
  };
  search: {
    modalLabel: string;
    inputLabel: string;
    placeholder: string;
    closeLabel: string;
    resultsLabel: string;
    navigate: string;
    open: string;
    close: string;
  };
  tags: {
    title: string;
    eyebrow: string;
    lead: string;
    allTags: string;
    taggedWith: string;
  };
  travel: {
    title: string;
    eyebrow: string;
    lead: string;
    backToTravel: string;
    itinerary: string;
    dayPrefix: string;
  };
  currently: {
    title: string;
    eyebrow: string;
    lead: string;
    play: string;
    practice: string;
    readWatch: string;
    onRepeat: string;
    githubTitle: string;
    githubLead: string;
    useTitle: string;
    useGroups: { dev: string; devices: string; subscriptions: string };
  };
  about: {
    title: string;
    eyebrow: string;
    whatIDo: string;
    beforeLabel: string;
    beforeTitle: string;
    beforeText: string;
    nowLabel: string;
    nowTitle: string;
    nowText: string;
    likeMost: string;
    likeMostLead: string;
    goalPrefix: string;
    goalWord: string;
    goalMid: string;
    resolutionLabel: string;
    resolutionText: string;
    statusLabel: string;
    statusText: string;
    outside: string;
    outsideKinds: {
      concerts: string;
      playing: string;
      reading: string;
      listening: string;
      practicing: string;
    };
    rulesTitle: string;
    sevenTitle: string;
  };
  cv: {
    title: string;
    eyebrow: string;
    downloadPdf: string;
    born: string;
    experience: string;
    projects: string;
    skills: string;
    education: string;
    languages: string;
  };
  notFound: {
    title: string;
    eyebrow: string;
    heading: string;
    body: string;
    backHome: string;
  };
}

const DICT: Record<Locale, UiCopy> = {
  en: {
    nav: {
      home: 'Home',
      tech: 'Tech',
      series: 'Series',
      journal: 'Journal',
      life: 'Life',
      travel: 'Travel',
      currently: 'Currently',
      about: 'About',
      cv: 'CV',
    },
    header: {
      mainNav: 'Main',
      searchLabel: 'Search posts',
      searchTitle: 'Search (⌘K or /)',
      themeToggle: 'Toggle dark mode',
      languageLabel: 'Language',
    },
    footer: {
      elsewhere: 'Elsewhere',
      travel: 'Travel',
      tags: 'Tags',
      cv: 'CV',
      rss: 'RSS',
      credit:
        'Miku illustrations are AI-generated (ChatGPT) fan art of Hatsune Miku, a character by Crypton Future Media, Inc., used non-commercially under the Piapro Character License.',
    },
    home: {
      title: 'Home',
      eyebrow: 'Idealistic Daydreamer',
      headlineLine1: 'A palette gives you the capability;',
      headlineLine2: 'you are the source of possibility.',
      tagline: '99% theory + 1% practice = me',
      newRelease: 'New release',
      onRepeat: 'On repeat',
      currently: 'Currently',
    },
    sections: {
      tech: { name: 'Tech', lead: 'Engineering notes, architecture deep-dives, and production postmortems.' },
      journal: { name: 'Journal', lead: 'Weekly reports, monthly refreshes, and yearly reviews.' },
      life: { name: 'Life', lead: 'Books, concerts, and essays outside of code.' },
      allPosts: 'All posts',
      archive: 'Archive',
      categories: 'Categories',
      postsCount: (n) => `${n} ${n === 1 ? 'track' : 'tracks'}`,
    },
    series: {
      title: 'Series',
      eyebrow: 'Discography',
      lead: 'Multi-part technical albums, ordered chapter by chapter.',
      all: 'All',
      chapterLabel: 'Series',
      tracksCount: (n) => `${n} ${n === 1 ? 'track' : 'tracks'}`,
      backToSeries: 'Series',
      more: { title: 'More Series', subtitle: 'Additional tutorial albums' },
      shelves: {
        systems: { title: 'Systems & Networking', subtitle: 'Network protocols, from the browser to the wire' },
        languages: { title: 'Languages & Runtimes', subtitle: 'Modern C++ engineering discipline' },
        'data-cloud': { title: 'Data & Cloud Infrastructure', subtitle: 'Kubernetes orchestration' },
      },
      descriptions: {
        network:
          'Comprehensive internet protocol architecture: from browser keystroke and NICs to Ethernet, BGP routing, and modern transport protocols.',
        'more-effective-cpp':
          'Scott Meyers advanced C++ techniques: deep dive into exception safety, smart pointers, efficiency optimizations, and modern design patterns.',
        k8s: 'Cloud-native production engineering: container runtimes, API Server scheduling, service mesh traffic shaping, and incident triage.',
        'effective-cpp': 'Modern C++ engineering discipline: 55 golden rules for improving software design and implementation.',
      },
    },
    article: {
      updated: 'updated',
      onThisPage: 'On this page',
      previousTrack: '← previous track',
      nextTrack: 'next track →',
      comments: 'Comments',
      fallbackNotice: (orig) =>
        `This post is not yet available in English — showing the original (${LOCALE_META[orig].label}).`,
      moreNav: 'More',
    },
    search: {
      modalLabel: 'Quick switcher',
      inputLabel: 'Find a document by title, tag or full text',
      placeholder: 'Search titles, tags and full text…',
      closeLabel: 'Close search',
      resultsLabel: 'Search results',
      navigate: 'navigate',
      open: 'open',
      close: 'close',
    },
    tags: {
      title: 'Tags',
      eyebrow: 'Index',
      lead: 'Every topic across Tech, Series, Journal, and Life.',
      allTags: 'All tags',
      taggedWith: 'Tagged',
    },
    travel: {
      title: 'Travel',
      eyebrow: 'Atlas',
      lead: 'Journeys mapped with routes and mementos.',
      backToTravel: 'Travel',
      itinerary: 'Itinerary',
      dayPrefix: 'Day',
    },
    currently: {
      title: 'Currently',
      eyebrow: 'Now',
      lead: 'What I am playing, practicing, reading, and listening to.',
      play: 'Play',
      practice: 'Practice',
      readWatch: 'Read & watch',
      onRepeat: 'On repeat',
      githubTitle: 'Recent GitHub activity',
      githubLead: 'Latest pushed repositories.',
      useTitle: 'Setup & tools',
      useGroups: { dev: 'Dev', devices: 'Devices', subscriptions: 'Subscriptions' },
    },
    about: {
      title: 'About',
      eyebrow: 'About',
      whatIDo: 'What I do',
      beforeLabel: 'Before',
      beforeTitle: 'Backend engineer',
      beforeText: 'Java and Go, distributed systems: RTC signaling, logging pipelines and the microservices around them.',
      nowLabel: 'Now',
      nowTitle: 'Building with LLMs',
      nowText: 'Agents, AI-assisted workflows, and the systems that make them dependable.',
      likeMost: 'What I like most',
      likeMostLead: 'Building my own apps for my own requirements. Things I run every day, not things I demo once.',
      goalPrefix: 'Ultimate goal: ',
      goalWord: 'antifragile',
      goalMid: '. The rest is on ',
      resolutionLabel: 'Current resolution',
      resolutionText: 'Reduce the contradictions around me.',
      statusLabel: 'Current status',
      statusText: 'Trial and error, looking for a way of living that fits.',
      outside: 'Outside of code',
      outsideKinds: {
        concerts: 'Concerts',
        playing: 'Playing',
        reading: 'Reading',
        listening: 'Listening',
        practicing: 'Practicing',
      },
      rulesTitle: 'Life-long rules',
      sevenTitle: '我曾七次鄙视自己的灵魂',
    },
    cv: {
      title: 'CV',
      eyebrow: 'Curriculum Vitae',
      downloadPdf: 'Download PDF',
      born: 'Born',
      experience: 'Experience',
      projects: 'Projects',
      skills: 'Skills',
      education: 'Education',
      languages: 'Languages',
    },
    notFound: {
      title: '404',
      eyebrow: '404 · Track not found',
      heading: 'This page is off the setlist.',
      body: 'The URL may have moved or never existed.',
      backHome: 'Back to Home',
    },
  },
  zh: {
    nav: {
      home: '首页',
      tech: '技术',
      series: '专栏',
      journal: '日志',
      life: '生活',
      travel: '旅行',
      currently: '近况',
      about: '关于',
      cv: '简历',
    },
    header: {
      mainNav: '主导航',
      searchLabel: '搜索文章',
      searchTitle: '搜索 (⌘K 或 /)',
      themeToggle: '切换深色模式',
      languageLabel: '语言',
    },
    footer: {
      elsewhere: '其他链接',
      travel: '旅行',
      tags: '标签',
      cv: '简历',
      rss: 'RSS',
      credit:
        '初音未来插画为基于 Crypton Future Media, Inc. 角色的 AI 生成同人作品（ChatGPT），依 Piapro 角色许可非商业使用。',
    },
    home: {
      title: '首页',
      eyebrow: 'Idealistic Daydreamer',
      headlineLine1: '调色盘赋予你能力，',
      headlineLine2: '而你是可能性的源泉。',
      tagline: '99% 理论 + 1% 实践 = 我',
      newRelease: '最新发布',
      onRepeat: '单曲循环',
      currently: '近况',
    },
    sections: {
      tech: { name: '技术', lead: '工程笔记、架构拆解与生产环境复盘。' },
      journal: { name: '日志', lead: '周报、月度回顾与年度总结。' },
      life: { name: '生活', lead: '阅读、演唱会与代码之外的随笔。' },
      allPosts: '全部文章',
      archive: '归档',
      categories: '分类',
      postsCount: (n) => `${n} 篇`,
    },
    series: {
      title: '专栏',
      eyebrow: '专辑目录',
      lead: '按章节编排的系统性技术专栏。',
      all: '全部',
      chapterLabel: '专栏',
      tracksCount: (n) => `${n} 篇`,
      backToSeries: '专栏',
      more: { title: '更多专栏', subtitle: '其他教程专辑' },
      shelves: {
        systems: { title: '系统与网络', subtitle: '从浏览器到物理线路的网络协议' },
        languages: { title: '语言与运行时', subtitle: '现代 C++ 工程实践' },
        'data-cloud': { title: '数据与云原生基础设施', subtitle: 'Kubernetes 编排与运维' },
      },
      descriptions: {
        network: '互联网协议全景架构：从浏览器按键与网卡到以太网、BGP 路由与现代传输协议。',
        'more-effective-cpp': 'Scott Meyers 进阶 C++ 技巧：深入异常安全、智能指针、性能优化与现代设计模式。',
        k8s: '云原生生产工程：容器运行时、API Server 调度、服务网格流量治理与故障排查。',
        'effective-cpp': '现代 C++ 工程规范：改善软件设计与实现的 55 条黄金准则。',
      },
    },
    article: {
      updated: '更新于',
      onThisPage: '目录',
      previousTrack: '← 上一篇',
      nextTrack: '下一篇 →',
      comments: '评论',
      fallbackNotice: (orig) =>
        `本文暂无中文版本，以下为原文（${LOCALE_META[orig].label}）。`,
      moreNav: '更多',
    },
    search: {
      modalLabel: '快速搜索',
      inputLabel: '按标题、标签或全文搜索文档',
      placeholder: '搜索标题、标签与正文…',
      closeLabel: '关闭搜索',
      resultsLabel: '搜索结果',
      navigate: '选择',
      open: '打开',
      close: '关闭',
    },
    tags: {
      title: '标签',
      eyebrow: '索引',
      lead: '涵盖技术、专栏、日志与生活的全部主题标签。',
      allTags: '全部标签',
      taggedWith: '标签',
    },
    travel: {
      title: '旅行',
      eyebrow: '足迹地图',
      lead: '用路线与回忆记录的旅程。',
      backToTravel: '旅行',
      itinerary: '行程',
      dayPrefix: '第',
    },
    currently: {
      title: '近况',
      eyebrow: 'Now',
      lead: '最近在玩、在练、在读和在听的内容。',
      play: '在玩',
      practice: '在练',
      readWatch: '在读与在看',
      onRepeat: '单曲循环',
      githubTitle: '近期 GitHub 动态',
      githubLead: '最近推送的代码仓库。',
      useTitle: '设备与工具',
      useGroups: { dev: '开发', devices: '设备', subscriptions: '订阅' },
    },
    about: {
      title: '关于',
      eyebrow: '关于',
      whatIDo: '我在做什么',
      beforeLabel: '以前',
      beforeTitle: '后端工程师',
      beforeText: 'Java 与 Go 分布式系统：RTC 信令、日志链路与周边微服务。',
      nowLabel: '现在',
      nowTitle: '基于 LLM 构建系统',
      nowText: 'Agent、AI 辅助工作流，以及让它们可靠运行的系统。',
      likeMost: '我最喜欢的事',
      likeMostLead: '为自己的需求亲手构建应用——每天都在运行的工具，而不是只演示一次的 demo。',
      goalPrefix: '终极目标：',
      goalWord: '反脆弱',
      goalMid: '。其余代码都在 ',
      resolutionLabel: '当前课题',
      resolutionText: '减少身边的矛盾。',
      statusLabel: '当前状态',
      statusText: '在试错中寻找适合自己的生活方式。',
      outside: '代码之外',
      outsideKinds: {
        concerts: '演唱会',
        playing: '游戏',
        reading: '阅读',
        listening: '在听',
        practicing: '练习',
      },
      rulesTitle: '人生准则',
      sevenTitle: '我曾七次鄙视自己的灵魂',
    },
    cv: {
      title: '简历',
      eyebrow: '个人简历',
      downloadPdf: '下载 PDF',
      born: '出生年份',
      experience: '工作经历',
      projects: '个人项目',
      skills: '技能栈',
      education: '教育背景',
      languages: '语言能力',
    },
    notFound: {
      title: '404',
      eyebrow: '404 · 未找到页面',
      heading: '这一页不在歌单里。',
      body: '链接可能已迁移，或从未存在过。',
      backHome: '返回首页',
    },
  },
  ja: {
    nav: {
      home: 'ホーム',
      tech: '技術',
      series: '連載',
      journal: '日誌',
      life: '生活',
      travel: '旅',
      currently: '近況',
      about: 'プロフィール',
      cv: '履歴書',
    },
    header: {
      mainNav: 'メインナビゲーション',
      searchLabel: '記事を検索',
      searchTitle: '検索 (⌘K または /)',
      themeToggle: 'ダークモード切替',
      languageLabel: '言語',
    },
    footer: {
      elsewhere: 'その他',
      travel: '旅',
      tags: 'タグ',
      cv: '履歴書',
      rss: 'RSS',
      credit:
        '初音ミクのイラストはクリプトン・フューチャー・メディア株式会社のキャラクターに基づく AI 生成（ChatGPT）ファンアートであり、ピアプロ・キャラクター・ライセンスに基づき非営利で使用しています。',
    },
    home: {
      title: 'ホーム',
      eyebrow: 'Idealistic Daydreamer',
      headlineLine1: 'パレットが能力を与え、',
      headlineLine2: '可能性の源はあなた自身。',
      tagline: '99% 理論 + 1% 実践 = 私',
      newRelease: '最新リリース',
      onRepeat: 'リピート再生中',
      currently: '近況',
    },
    sections: {
      tech: { name: '技術', lead: 'エンジニアリングノート、アーキテクチャ解説、本番障害の振り返り。' },
      journal: { name: '日誌', lead: '週報、月次リフレッシュ、年次レビュー。' },
      life: { name: '生活', lead: '読書、ライブ、コード以外のエッセイ。' },
      allPosts: 'すべての記事',
      archive: 'アーカイブ',
      categories: 'カテゴリー',
      postsCount: (n) => `${n} 件`,
    },
    series: {
      title: '連載',
      eyebrow: 'ディスコグラフィー',
      lead: '章立てで体系的にまとめた技術シリーズ。',
      all: 'すべて',
      chapterLabel: '連載',
      tracksCount: (n) => `${n} 話`,
      backToSeries: '連載一覧',
      more: { title: 'その他の連載', subtitle: 'その他のチュートリアル' },
      shelves: {
        systems: { title: 'システムとネットワーク', subtitle: 'ブラウザから物理回線までのネットワークプロトコル' },
        languages: { title: '言語とランタイム', subtitle: 'モダン C++ のエンジニアリング規律' },
        'data-cloud': { title: 'データとクラウド基盤', subtitle: 'Kubernetes オーケストレーション' },
      },
      descriptions: {
        network: 'ブラウザの入力と NIC からイーサネット、BGP ルーティング、最新トランスポートプロトコルまでの包括的ネットワーク解説。',
        'more-effective-cpp': 'Scott Meyers の高度な C++ 技法：例外安全性、スマートポインタ、最適化、モダンデザインパターン。',
        k8s: 'クラウドネイティブ本番運用：コンテナランタイム、API Server スケジューリング、サービスメッシュ、障害対応。',
        'effective-cpp': 'モダン C++ エンジニアリング規律：設計と実装を改善する 55 の黄金則。',
      },
    },
    article: {
      updated: '更新',
      onThisPage: '目次',
      previousTrack: '← 前の記事',
      nextTrack: '次の記事 →',
      comments: 'コメント',
      fallbackNotice: (orig) =>
        `この記事の日本語版はまだありません。原文（${LOCALE_META[orig].label}）を表示しています。`,
      moreNav: 'もっと見る',
    },
    search: {
      modalLabel: 'クイック検索',
      inputLabel: 'タイトル・タグ・本文から検索',
      placeholder: 'タイトル、タグ、本文を検索…',
      closeLabel: '検索を閉じる',
      resultsLabel: '検索結果',
      navigate: '移動',
      open: '開く',
      close: '閉じる',
    },
    tags: {
      title: 'タグ',
      eyebrow: 'インデックス',
      lead: '技術・連載・日誌・生活の全トピック。',
      allTags: 'すべてのタグ',
      taggedWith: 'タグ',
    },
    travel: {
      title: '旅',
      eyebrow: 'アトラス',
      lead: 'ルートと思い出を地図に残す旅の記録。',
      backToTravel: '旅一覧',
      itinerary: '旅程',
      dayPrefix: 'Day',
    },
    currently: {
      title: '近況',
      eyebrow: 'Now',
      lead: '最近プレイしていること、練習していること、読んでいる本、聴いている音楽。',
      play: 'プレイ中',
      practice: '練習中',
      readWatch: '読書・視聴',
      onRepeat: 'リピート再生中',
      githubTitle: '最近の GitHub アクティビティ',
      githubLead: '最近プッシュしたリポジトリ。',
      useTitle: '開発環境・ツール',
      useGroups: { dev: '開発', devices: 'デバイス', subscriptions: 'サブスクリプション' },
    },
    about: {
      title: 'プロフィール',
      eyebrow: 'プロフィール',
      whatIDo: 'していること',
      beforeLabel: '以前',
      beforeTitle: 'バックエンドエンジニア',
      beforeText: 'Java と Go による分散システム：RTC シグナリング、ログパイプライン、周辺マイクロサービス。',
      nowLabel: '現在',
      nowTitle: 'LLM を使った開発',
      nowText: 'エージェント、AI 支援ワークフロー、そしてそれらを信頼できる形で動かすシステム。',
      likeMost: '一番好きなこと',
      likeMostLead: '自分の必要のために自分のアプリを作ること。一度きりのデモではなく、毎日使い続けるもの。',
      goalPrefix: '究極の目標：',
      goalWord: '反脆弱（antifragile）',
      goalMid: '。他のコードは ',
      resolutionLabel: '現在のテーマ',
      resolutionText: '身の回りの矛盾を減らすこと。',
      statusLabel: '現在のステータス',
      statusText: '試行錯誤しながら、自分に合った生き方を探している。',
      outside: 'コードの外で',
      outsideKinds: {
        concerts: 'ライブ',
        playing: 'ゲーム',
        reading: '読書',
        listening: '音楽',
        practicing: '練習',
      },
      rulesTitle: '人生のルール',
      sevenTitle: '我曾七次鄙视自己的灵魂',
    },
    cv: {
      title: '履歴書',
      eyebrow: 'Curriculum Vitae',
      downloadPdf: 'PDF をダウンロード',
      born: '生年',
      experience: '職歴',
      projects: '個人プロジェクト',
      skills: 'スキル',
      education: '学歴',
      languages: '言語',
    },
    notFound: {
      title: '404',
      eyebrow: '404 · ページが見つかりません',
      heading: 'このページはセットリストにありません。',
      body: 'URL が移動したか、存在しない可能性があります。',
      backHome: 'ホームへ戻る',
    },
  },
};

export function ui(locale: Locale): UiCopy {
  return DICT[locale] ?? DICT[DEFAULT_LOCALE];
}
