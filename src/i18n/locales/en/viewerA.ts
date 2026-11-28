/** Viewer components (batch A): archive, code, csv, diff, docx, html, image,
 * json, pdf, pptx, text, video, vtt, xlsx and yaml/toml viewers. */
export default {
  // Shared viewer UI
  "unsaved": "• unsaved",
  "expand": "Expand",
  "collapse": "Collapse",

  // ArchiveViewer
  "readingArchive": "Reading archive…",
  "failedToOpenArchive": "Failed to open archive: {{error}}",
  "extractTitle": "Extract archive to a folder…",
  "extractDialogTitle": "Extract {{fileName}} to…",
  "extract": "Extract",
  "extracting": "Extracting…",
  "extractFailedPrefix": "Extract failed:",
  "extractFailed": "Extract failed: {{error}}",
  "extractedFiles_one": "Extracted {{count}} file",
  "extractedFiles_other": "Extracted {{count}} files",
  "extractedFolders_one": "and {{count}} folder",
  "extractedFolders_other": "and {{count}} folders",
  "extractedTo": "to {{destination}}",
  "filesCount_one": "{{count}} file",
  "filesCount_other": "{{count}} files",
  "foldersCount_one": "{{count}} folder",
  "foldersCount_other": "{{count}} folders",
  "uncompressed": "uncompressed",
  "compressionRatio": "{{percent}}% ratio",
  "archiveFallback": "archive",

  // CsvViewer
  "rowsColumns": "{{rows}} rows · {{columns}} columns",
  "csvParseError": "CSV parse error: {{error}}",
  "pageOf": "Page {{page}} / {{totalPages}}",

  // DiffViewer
  "loadingDiff": "Loading diff…",
  "binaryNoDiff": "Binary file — diff not available.",
  "noChanges": "No changes.",
  "workingToIndex": "Working → Index",
  "staged": "Staged",
  "workingToHead": "Working → HEAD",
  "commitShort": "Commit {{sha}}",
  "hunksCount_one": "· {{count}} hunk",
  "hunksCount_other": "· {{count}} hunks",
  "prevChange": "Previous change",
  "nextChange": "Next change",
  "sideBySide": "Side-by-side",
  "unified": "Unified",

  // DocxViewer
  "loadingDocument": "Loading document…",
  "failedToOpenDocument": "Failed to open document: {{error}}",

  // HtmlViewer
  "htmlPreview": "HTML Preview",

  // ImageViewer
  "loadingImage": "Loading image…",
  "failedToOpenImage": "Failed to open image: {{error}}",
  "showActualSize": "Show at actual size",
  "fitToWindow": "Fit to window",
  "actualSize": "Actual size",
  "fit": "Fit",
  "imageFallback": "image",

  // JsonViewer / JsonTree
  "jsonParseError": "JSON parse error: {{error}}",
  "itemsCount_one": "{{count}} item",
  "itemsCount_other": "{{count}} items",
  "keysCount_one": "{{count}} key",
  "keysCount_other": "{{count}} keys",

  // PdfViewer
  "loadingPdf": "Loading PDF…",
  "failedToOpenPdf": "Failed to open PDF: {{error}}",
  "previousPage": "Previous page",
  "nextPage": "Next page",
  "pageNumber": "Page number",
  "fitToWidth": "Fit to width",
  "fitWidth": "Fit width",

  // PptxViewer
  "loadingPresentation": "Loading presentation…",
  "failedToOpenPresentation": "Failed to open presentation: {{error}}",

  // TextViewer
  "linesCount_one": "{{count}} line",
  "linesCount_other": "{{count}} lines",
  "toggleWordWrap": "Toggle word wrap",
  "wrap": "Wrap",

  // VideoViewer
  "loadingVideo": "Loading video…",
  "failedToOpenVideo": "Failed to open video: {{error}}",
  "unsupportedVideo": "This video format or codec isn't supported by the system webview.",
  "videoFallback": "video",

  // VttViewer
  "transcript": "Transcript",
  "speakersCount_one": "{{count}} speaker",
  "speakersCount_other": "{{count}} speakers",
  "cuesCount_one": "{{count}} cue",
  "cuesCount_other": "{{count}} cues",
  "copyEntireTranscript": "Copy entire transcript",
  "copyAll": "Copy all",
  "searchTranscript": "Search transcript…",
  "allSpeakers": "All speakers",
  "noCuesFound": "No cues found in this VTT file",
  "noCuesBody":
    "The file loaded but no timed cues could be parsed. The raw contents are shown below for inspection.",
  "noCuesMatchFilters": "No cues match your filters.",
  "transcriptCopied": "Transcript copied to clipboard",
  "copyTranscriptFailed": "Failed to copy transcript",
  "copiedToClipboard": "Copied to clipboard",
  "copyFailed": "Failed to copy",
  "copyThisUtterance": "Copy this utterance",

  // XlsxViewer
  "loadingWorkbook": "Loading workbook…",
  "failedToOpenWorkbook": "Failed to open workbook: {{error}}",
  "noSheets": "Workbook contains no sheets.",

  // YamlTomlViewer
  "parseError": "Parse error: {{error}}",
  "cannotRenderTree": "Cannot render tree — parse error above.",
  "emptyDocument": "Empty document.",
} as const;
