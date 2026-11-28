/** 查看器组件（A 批）：压缩包、代码、CSV、diff、docx、html、图片、JSON、
 * PDF、PPT、文本、视频、VTT、Excel 以及 YAML/TOML 查看器。 */
export default {
  // 通用查看器 UI
  "unsaved": "• 未保存",
  "expand": "展开",
  "collapse": "收起",

  // ArchiveViewer
  "readingArchive": "正在读取压缩包…",
  "failedToOpenArchive": "无法打开压缩包：{{error}}",
  "extractTitle": "解压到文件夹…",
  "extractDialogTitle": "将 {{fileName}} 解压到…",
  "extract": "解压",
  "extracting": "正在解压…",
  "extractFailedPrefix": "解压失败：",
  "extractFailed": "解压失败：{{error}}",
  "extractedFiles_one": "已解压 {{count}} 个文件",
  "extractedFiles_other": "已解压 {{count}} 个文件",
  "extractedFolders_one": "和 {{count}} 个文件夹",
  "extractedFolders_other": "和 {{count}} 个文件夹",
  "extractedTo": "到 {{destination}}",
  "filesCount_one": "{{count}} 个文件",
  "filesCount_other": "{{count}} 个文件",
  "foldersCount_one": "{{count}} 个文件夹",
  "foldersCount_other": "{{count}} 个文件夹",
  "uncompressed": "未压缩",
  "compressionRatio": "{{percent}}% 压缩比",
  "archiveFallback": "压缩包",

  // CsvViewer
  "rowsColumns": "{{rows}} 行 · {{columns}} 列",
  "csvParseError": "CSV 解析错误：{{error}}",
  "pageOf": "第 {{page}} 页 / 共 {{totalPages}} 页",

  // DiffViewer
  "loadingDiff": "正在加载差异…",
  "binaryNoDiff": "二进制文件——无法显示差异",
  "noChanges": "无更改",
  "workingToIndex": "工作区 → 暂存区",
  "staged": "已暂存",
  "workingToHead": "工作区 → HEAD",
  "commitShort": "提交 {{sha}}",
  "hunksCount_one": "· {{count}} 处更改",
  "hunksCount_other": "· {{count}} 处更改",
  "prevChange": "上一处更改",
  "nextChange": "下一处更改",
  "sideBySide": "并排",
  "unified": "合并视图",

  // DocxViewer
  "loadingDocument": "正在加载文档…",
  "failedToOpenDocument": "无法打开文档：{{error}}",

  // HtmlViewer
  "htmlPreview": "HTML 预览",

  // ImageViewer
  "loadingImage": "正在加载图片…",
  "failedToOpenImage": "无法打开图片：{{error}}",
  "showActualSize": "显示实际大小",
  "fitToWindow": "适应窗口",
  "actualSize": "实际大小",
  "fit": "适应",
  "imageFallback": "图片",

  // JsonViewer / JsonTree
  "jsonParseError": "JSON 解析错误：{{error}}",
  "itemsCount_one": "{{count}} 项",
  "itemsCount_other": "{{count}} 项",
  "keysCount_one": "{{count}} 个键",
  "keysCount_other": "{{count}} 个键",

  // PdfViewer
  "loadingPdf": "正在加载 PDF…",
  "failedToOpenPdf": "无法打开 PDF：{{error}}",
  "previousPage": "上一页",
  "nextPage": "下一页",
  "pageNumber": "页码",
  "fitToWidth": "适应宽度",
  "fitWidth": "适应宽度",

  // PptxViewer
  "loadingPresentation": "正在加载演示文稿…",
  "failedToOpenPresentation": "无法打开演示文稿：{{error}}",

  // TextViewer
  "linesCount_one": "{{count}} 行",
  "linesCount_other": "{{count}} 行",
  "toggleWordWrap": "切换自动换行",
  "wrap": "自动换行",

  // VideoViewer
  "loadingVideo": "正在加载视频…",
  "failedToOpenVideo": "无法打开视频：{{error}}",
  "unsupportedVideo": "系统 webview 不支持此视频格式或编解码器。",
  "videoFallback": "视频",

  // VttViewer
  "transcript": "转录",
  "speakersCount_one": "{{count}} 位说话人",
  "speakersCount_other": "{{count}} 位说话人",
  "cuesCount_one": "{{count}} 条字幕",
  "cuesCount_other": "{{count}} 条字幕",
  "copyEntireTranscript": "复制全部转录文本",
  "copyAll": "复制全部",
  "searchTranscript": "搜索转录…",
  "allSpeakers": "全部说话人",
  "noCuesFound": "此 VTT 文件中未找到字幕",
  "noCuesBody": "文件已加载，但未能解析出带时间的字幕。下方显示原始内容以供检查。",
  "noCuesMatchFilters": "没有符合筛选条件的字幕。",
  "transcriptCopied": "转录文本已复制到剪贴板",
  "copyTranscriptFailed": "复制转录文本失败",
  "copiedToClipboard": "已复制到剪贴板",
  "copyFailed": "复制失败",
  "copyThisUtterance": "复制此条内容",

  // XlsxViewer
  "loadingWorkbook": "正在加载工作簿…",
  "failedToOpenWorkbook": "无法打开工作簿：{{error}}",
  "noSheets": "工作簿不包含任何工作表",

  // YamlTomlViewer
  "parseError": "解析错误：{{error}}",
  "cannotRenderTree": "无法渲染树——解析错误见上",
  "emptyDocument": "空文档",
} as const;
