/** 内置命令标签、分类及其用户可见消息（简体中文）。 */
export default {
  "commands.allSupported": "全部支持的格式",
  "commands.category.file": "文件",
  "commands.category.edit": "编辑",
  "commands.category.view": "视图",
  "commands.category.terminal": "终端",
  "commands.category.go": "跳转",
  "commands.category.help": "帮助",

  "commands.file.openFile": "打开文件…",
  "commands.file.openFolder": "打开文件夹…",
  "commands.file.addFolder": "添加文件夹到工作区…",
  "commands.file.saveWorkspace": "保存工作区…",
  "commands.file.openWorkspace": "打开工作区…",
  "commands.file.exportPdf": "导出为 PDF…",
  "commands.file.closeTab": "关闭标签页",
  "commands.file.closeAllTabs": "关闭全部标签页",

  "commands.edit.find": "在文件中查找",
  "commands.edit.findNext": "查找下一个",
  "commands.edit.findPrevious": "查找上一个",
  "commands.edit.globalSearch": "在所有文件中查找",
  "commands.edit.format": "格式化文档",

  "commands.view.toggleSidebar": "切换侧边栏",
  "commands.view.toggleTerminal": "切换终端",
  "commands.view.toggleSplitView": "切换分屏视图",
  "commands.view.toggleMinimap": "切换小地图",
  "commands.view.zenMode": "切换禅模式",
  "commands.view.fullscreen": "切换全屏",
  "commands.view.presentation": "开始演示",
  "commands.view.zoomIn": "放大",
  "commands.view.zoomOut": "缩小",
  "commands.view.zoomReset": "重置缩放",

  "commands.terminal.new": "新建终端",

  "commands.go.nextTab": "下一个标签页",
  "commands.go.prevTab": "上一个标签页",
  "commands.go.quickOpen": "快速打开文件…",
  "commands.go.commandPalette": "命令面板…",

  "commands.help.shortcuts": "键盘快捷键",

  "commands.format.notSupported": "此文件格式不支持格式化",
  "commands.format.failed": "格式化失败：{{error}}",
  "commands.format.formatted": "文档已格式化",
  "commands.format.alreadyFormatted": "已是格式化后的内容",
  "commands.presentation.openMarkdown": "打开 Markdown 文件即可开始演示",
  "commands.presentation.markdownOnly": "演示模式仅适用于 Markdown 文件",
} as Record<string, string>;
