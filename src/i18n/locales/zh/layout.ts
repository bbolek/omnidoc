/** 界面框架：标题栏、状态栏、标签栏、面包屑、活动栏、侧栏面板标题、
 * Claude 抽屉与禅模式提示（简体中文）。 */
export default {
  "layout.zen.exitHint": "按 Esc 或 Ctrl+Shift+Z 退出禅模式",

  "layout.titlebar.clickToDisable": "{{path}}\n(点击可禁用——将隐藏该文件夹的标签页)",
  "layout.titlebar.clickToEnable": "{{path}}\n(点击可启用——该文件夹的标签页当前已隐藏)",
  "layout.claude.liveTailing": "Claude — 正在实时跟踪会话 (Ctrl+Shift+L)",
  "layout.claude.toggleDrawer": "切换 Claude 实时抽屉 (Ctrl+Shift+L)",
  "layout.window.minimize": "最小化",
  "layout.window.maximize": "最大化",
  "layout.window.close": "关闭",

  "layout.status.lines": "{{count}} 行",
  "layout.status.wordsReadTime": "{{words}} 字 · 约 {{minutes}} 分钟",
  "layout.status.zoomOutTitle": "缩小 (Ctrl+-)",
  "layout.status.zoomResetTitle": "重置缩放 (Ctrl+0)",
  "layout.status.zoomInTitle": "放大 (Ctrl+=)",
  "layout.status.formatTitle": "格式化文档 (Ctrl+Shift+F)",
  "layout.status.format": "格式化",
  "layout.status.switchTheme": "切换主题",
  "layout.status.builtinThemes": "内置",
  "layout.status.myThemes": "我的主题",
  "layout.status.createTheme": "创建主题…",
  "layout.status.editTheme": "编辑主题",

  "layout.tab.close": "关闭",
  "layout.tab.closeOthers": "关闭其它标签页",
  "layout.tab.closeToLeft": "关闭左侧标签页",
  "layout.tab.closeToRight": "关闭右侧标签页",
  "layout.tab.showInFolder": "在文件夹中显示",
  "layout.tab.copyPath": "复制路径",
  "layout.tab.closeAll": "关闭全部",

  "layout.breadcrumb.copied": "已复制！",
  "layout.breadcrumb.clickToCopy": "{{path}}\n点击复制完整路径",

  "layout.activity.fileExplorer": "文件资源管理器",
  "layout.activity.tableOfContents": "目录",
  "layout.activity.recentFiles": "最近文件",
  "layout.activity.search": "搜索 (Ctrl+Shift+F)",
  "layout.activity.git": "Git",
  "layout.activity.frontmatter": "元数据",
  "layout.activity.tags": "标签",
  "layout.activity.moveToLeft": "将侧边栏移到左侧",
  "layout.activity.moveToRight": "将侧边栏移到右侧",

  "layout.drawer.dragToResize": "拖动调整大小",
  "layout.drawer.claude": "Claude",
  "layout.drawer.close": "关闭抽屉",

  "layout.sidebar.explorer": "资源管理器",
  "layout.sidebar.contents": "目录",
  "layout.sidebar.recent": "最近",
  "layout.sidebar.search": "搜索",
  "layout.sidebar.git": "Git",
  "layout.sidebar.frontmatter": "元数据",
  "layout.sidebar.tags": "标签",
} as Record<string, string>;
