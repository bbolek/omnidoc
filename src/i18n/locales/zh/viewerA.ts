/** 查看器组件（A 批）：压缩包、代码、CSV、diff、docx、html、图片、JSON、
 * PDF、PPT、文本、视频、VTT、Excel 以及 YAML/TOML 查看器。 */
export default {
  // 通用查看器 UI
  "viewerA.unsaved": "• 未保存",
  "viewerA.expand": "展开",
  "viewerA.collapse": "收起",

  // ArchiveViewer
  "viewerA.readingArchive": "正在读取压缩包…",
  "viewerA.failedToOpenArchive": "无法打开压缩包：{{error}}",
  "viewerA.extractTitle": "解压到文件夹…",
  "viewerA.extractDialogTitle": "将 {{fileName}} 解压到…",
  "viewerA.extract": "解压",
  "viewerA.extracting": "正在解压…",
  "viewerA.extractFailedPrefix": "解压失败：",
  "viewerA.extractFailed": "解压失败：{{error}}",
  "viewerA.extractedFiles_one": "已解压 {{count}} 个文件",
  "viewerA.extractedFiles_other": "已解压 {{count}} 个文件",
  "viewerA.extractedFolders_one": "和 {{count}} 个文件夹",
  "viewerA.extractedFolders_other": "和 {{count}} 个文件夹",
  "viewerA.extractedTo": "到 {{destination}}",
  "viewerA.filesCount_one": "{{count}} 个文件",
  "viewerA.filesCount_other": "{{count}} 个文件",
  "viewerA.foldersCount_one": "{{count}} 个文件夹",
  "viewerA.foldersCount_other": "{{count}} 个文件夹",
  "viewerA.uncompressed": "未压缩",
  "viewerA.compressionRatio": "{{percent}}% 压缩比",
  "viewerA.archiveFallback": "压缩包",

  // CsvViewer
  "viewerA.rowsColumns": "{{rows}} 行 · {{columns}} 列",
  "viewerA.csvParseError": "CSV 解析错误：{{error}}",
  "viewerA.pageOf": "第 {{page}} 页 / 共 {{totalPages}} 页",

  // DiffViewer
  "viewerA.loadingDiff": "正在加载差异…",
  "viewerA.binaryNoDiff": "二进制文件——无法显示差异",
  "viewerA.noChanges": "无更改",
  "viewerA.workingToIndex": "工作区 → 暂存区",
  "viewerA.staged": "已暂存",
  "viewerA.workingToHead": "工作区 → HEAD",
  "viewerA.commitShort": "提交 {{sha}}",
  "viewerA.hunksCount_one": "· {{count}} 处更改",
  "viewerA.hunksCount_other": "· {{count}} 处更改",
  "viewerA.prevChange": "上一处更改",
  "viewerA.nextChange": "下一处更改",
  "viewerA.sideBySide": "并排",
  "viewerA.unified": "合并视图",

  // DocxViewer
  "viewerA.loadingDocument": "正在加载文档…",
  "viewerA.failedToOpenDocument": "无法打开文档：{{error}}",

  // HtmlViewer
  "viewerA.htmlPreview": "HTML 预览",

  // ImageViewer
  "viewerA.loadingImage": "正在加载图片…",
  "viewerA.failedToOpenImage": "无法打开图片：{{error}}",
  "viewerA.showActualSize": "显示实际大小",
  "viewerA.fitToWindow": "适应窗口",
  "viewerA.actualSize": "实际大小",
  "viewerA.fit": "适应",
  "viewerA.imageFallback": "图片",

  // JsonViewer / JsonTree
  "viewerA.jsonParseError": "JSON 解析错误：{{error}}",
  "viewerA.itemsCount_one": "{{count}} 项",
  "viewerA.itemsCount_other": "{{count}} 项",
  "viewerA.keysCount_one": "{{count}} 个键",
  "viewerA.keysCount_other": "{{count}} 个键",

  // PdfViewer
  "viewerA.loadingPdf": "正在加载 PDF…",
  "viewerA.failedToOpenPdf": "无法打开 PDF：{{error}}",
  "viewerA.previousPage": "上一页",
  "viewerA.nextPage": "下一页",
  "viewerA.pageNumber": "页码",
  "viewerA.fitToWidth": "适应宽度",
  "viewerA.fitWidth": "适应宽度",

  // PptxViewer
  "viewerA.loadingPresentation": "正在加载演示文稿…",
  "viewerA.failedToOpenPresentation": "无法打开演示文稿：{{error}}",

  // TextViewer
  "viewerA.linesCount_one": "{{count}} 行",
  "viewerA.linesCount_other": "{{count}} 行",
  "viewerA.toggleWordWrap": "切换自动换行",
  "viewerA.wrap": "自动换行",

  // VideoViewer
  "viewerA.loadingVideo": "正在加载视频…",
  "viewerA.failedToOpenVideo": "无法打开视频：{{error}}",
  "viewerA.unsupportedVideo": "系统 webview 不支持此视频格式或编解码器。",
  "viewerA.videoFallback": "视频",

  // VttViewer
  "viewerA.transcript": "转录",
  "viewerA.speakersCount_one": "{{count}} 位说话人",
  "viewerA.speakersCount_other": "{{count}} 位说话人",
  "viewerA.cuesCount_one": "{{count}} 条字幕",
  "viewerA.cuesCount_other": "{{count}} 条字幕",
  "viewerA.copyEntireTranscript": "复制全部转录文本",
  "viewerA.copyAll": "复制全部",
  "viewerA.searchTranscript": "搜索转录…",
  "viewerA.allSpeakers": "全部说话人",
  "viewerA.noCuesFound": "此 VTT 文件中未找到字幕",
  "viewerA.noCuesBody": "文件已加载，但未能解析出带时间的字幕。下方显示原始内容以供检查。",
  "viewerA.noCuesMatchFilters": "没有符合筛选条件的字幕。",
  "viewerA.transcriptCopied": "转录文本已复制到剪贴板",
  "viewerA.copyTranscriptFailed": "复制转录文本失败",
  "viewerA.copiedToClipboard": "已复制到剪贴板",
  "viewerA.copyFailed": "复制失败",
  "viewerA.copyThisUtterance": "复制此条内容",

  // XlsxViewer
  "viewerA.loadingWorkbook": "正在加载工作簿…",
  "viewerA.failedToOpenWorkbook": "无法打开工作簿：{{error}}",
  "viewerA.noSheets": "工作簿不包含任何工作表",

  // YamlTomlViewer
  "viewerA.parseError": "解析错误：{{error}}",
  "viewerA.cannotRenderTree": "无法渲染树——解析错误见上",
  "viewerA.emptyDocument": "空文档",
} as Record<string, string>;
