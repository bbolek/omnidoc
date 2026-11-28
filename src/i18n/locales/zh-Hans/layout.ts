/** 界面框架：标题栏、状态栏、标签栏、面包屑、活动栏、侧栏面板标题、
 * Claude 抽屉与禅模式提示（简体中文）。 */
export default {
  "zen.exitHint": "按 Esc 或 Ctrl+Shift+Z 退出禅模式",

  "titlebar.clickToDisable": "{{path}}\n(点击可禁用——将隐藏该文件夹的标签页)",
  "titlebar.clickToEnable": "{{path}}\n(点击可启用——该文件夹的标签页当前已隐藏)",
  "claude.liveTailing": "Claude — 正在实时跟踪会话 (Ctrl+Shift+L)",
  "claude.toggleDrawer": "切换 Claude 实时抽屉 (Ctrl+Shift+L)",
  "window.minimize": "最小化",
  "window.maximize": "最大化",
  "window.close": "关闭",

  "status.lines": "{{count}} 行",
  "status.wordsReadTime": "{{words}} 字 · 约 {{minutes}} 分钟",
  "status.zoomOutTitle": "缩小 (Ctrl+-)",
  "status.zoomResetTitle": "重置缩放 (Ctrl+0)",
  "status.zoomInTitle": "放大 (Ctrl+=)",
  "status.formatTitle": "格式化文档 (Ctrl+Shift+F)",
  "status.format": "格式化",
  "status.switchTheme": "切换主题",
  "status.builtinThemes": "内置",
  "status.myThemes": "我的主题",
  "status.createTheme": "创建主题…",
  "status.editTheme": "编辑主题",

  "tab.close": "关闭",
  "tab.closeOthers": "关闭其他标签页",
  "tab.closeToLeft": "关闭左侧标签页",
  "tab.closeToRight": "关闭右侧标签页",
  "tab.showInFolder": "在文件夹中显示",
  "tab.copyPath": "复制路径",
  "tab.closeAll": "关闭全部",

  "breadcrumb.copied": "已复制！",
  "breadcrumb.clickToCopy": "{{path}}\n点击复制完整路径",

  "activity.fileExplorer": "文件资源管理器",
  "activity.tableOfContents": "目录",
  "activity.recentFiles": "最近文件",
  "activity.search": "搜索 (Ctrl+Shift+F)",
  "activity.git": "Git",
  "activity.frontmatter": "元数据",
  "activity.tags": "标签",
  "activity.moveToLeft": "将侧边栏移到左侧",
  "activity.moveToRight": "将侧边栏移到右侧",

  "drawer.dragToResize": "拖动调整大小",
  "drawer.claude": "Claude",
  "drawer.close": "关闭抽屉",

  "sidebar.explorer": "资源管理器",
  "sidebar.contents": "目录",
  "sidebar.recent": "最近",
  "sidebar.search": "搜索",
  "sidebar.git": "Git",
  "sidebar.frontmatter": "元数据",
  "sidebar.tags": "标签",
} as const;

