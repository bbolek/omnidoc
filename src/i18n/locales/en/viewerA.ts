/** Viewer components (batch A): archive, code, csv, diff, docx, html, image,
 * json, pdf, pptx, text, video, vtt, xlsx and yaml/toml viewers. */
export default {
  // Shared viewer UI
  "viewerA.unsaved": "• unsaved",
  "viewerA.expand": "Expand",
  "viewerA.collapse": "Collapse",

  // ArchiveViewer
  "viewerA.readingArchive": "Reading archive…",
  "viewerA.failedToOpenArchive": "Failed to open archive: {{error}}",
  "viewerA.extractTitle": "Extract archive to a folder…",
  "viewerA.extractDialogTitle": "Extract {{fileName}} to…",
  "viewerA.extract": "Extract",
  "viewerA.extracting": "Extracting…",
  "viewerA.extractFailedPrefix": "Extract failed:",
  "viewerA.extractFailed": "Extract failed: {{error}}",
  "viewerA.extractedFiles_one": "Extracted {{count}} file",
  "viewerA.extractedFiles_other": "Extracted {{count}} files",
  "viewerA.extractedFolders_one": "and {{count}} folder",
  "viewerA.extractedFolders_other": "and {{count}} folders",
  "viewerA.extractedTo": "to {{destination}}",
  "viewerA.filesCount_one": "{{count}} file",
  "viewerA.filesCount_other": "{{count}} files",
  "viewerA.foldersCount_one": "{{count}} folder",
  "viewerA.foldersCount_other": "{{count}} folders",
  "viewerA.uncompressed": "uncompressed",
  "viewerA.compressionRatio": "{{percent}}% ratio",
  "viewerA.archiveFallback": "archive",

  // CsvViewer
  "viewerA.rowsColumns": "{{rows}} rows · {{columns}} columns",
  "viewerA.csvParseError": "CSV parse error: {{error}}",
  "viewerA.pageOf": "Page {{page}} / {{totalPages}}",

  // DiffViewer
  "viewerA.loadingDiff": "Loading diff…",
  "viewerA.binaryNoDiff": "Binary file — diff not available.",
  "viewerA.noChanges": "No changes.",
  "viewerA.workingToIndex": "Working → Index",
  "viewerA.staged": "Staged",
  "viewerA.workingToHead": "Working → HEAD",
  "viewerA.commitShort": "Commit {{sha}}",
  "viewerA.hunksCount_one": "· {{count}} hunk",
  "viewerA.hunksCount_other": "· {{count}} hunks",
  "viewerA.prevChange": "Previous change",
  "viewerA.nextChange": "Next change",
  "viewerA.sideBySide": "Side-by-side",
  "viewerA.unified": "Unified",

  // DocxViewer
  "viewerA.loadingDocument": "Loading document…",
  "viewerA.failedToOpenDocument": "Failed to open document: {{error}}",

  // HtmlViewer
  "viewerA.htmlPreview": "HTML Preview",

  // ImageViewer
  "viewerA.loadingImage": "Loading image…",
  "viewerA.failedToOpenImage": "Failed to open image: {{error}}",
  "viewerA.showActualSize": "Show at actual size",
  "viewerA.fitToWindow": "Fit to window",
  "viewerA.actualSize": "Actual size",
  "viewerA.fit": "Fit",
  "viewerA.imageFallback": "image",

  // JsonViewer / JsonTree
  "viewerA.jsonParseError": "JSON parse error: {{error}}",
  "viewerA.itemsCount_one": "{{count}} item",
  "viewerA.itemsCount_other": "{{count}} items",
  "viewerA.keysCount_one": "{{count}} key",
  "viewerA.keysCount_other": "{{count}} keys",

  // PdfViewer
  "viewerA.loadingPdf": "Loading PDF…",
  "viewerA.failedToOpenPdf": "Failed to open PDF: {{error}}",
  "viewerA.previousPage": "Previous page",
  "viewerA.nextPage": "Next page",
  "viewerA.pageNumber": "Page number",
  "viewerA.fitToWidth": "Fit to width",
  "viewerA.fitWidth": "Fit width",

  // PptxViewer
  "viewerA.loadingPresentation": "Loading presentation…",
  "viewerA.failedToOpenPresentation": "Failed to open presentation: {{error}}",

  // TextViewer
  "viewerA.linesCount_one": "{{count}} line",
  "viewerA.linesCount_other": "{{count}} lines",
  "viewerA.toggleWordWrap": "Toggle word wrap",
  "viewerA.wrap": "Wrap",

  // VideoViewer
  "viewerA.loadingVideo": "Loading video…",
  "viewerA.failedToOpenVideo": "Failed to open video: {{error}}",
  "viewerA.unsupportedVideo": "This video format or codec isn't supported by the system webview.",
  "viewerA.videoFallback": "video",

  // VttViewer
  "viewerA.transcript": "Transcript",
  "viewerA.speakersCount_one": "{{count}} speaker",
  "viewerA.speakersCount_other": "{{count}} speakers",
  "viewerA.cuesCount_one": "{{count}} cue",
  "viewerA.cuesCount_other": "{{count}} cues",
  "viewerA.copyEntireTranscript": "Copy entire transcript",
  "viewerA.copyAll": "Copy all",
  "viewerA.searchTranscript": "Search transcript…",
  "viewerA.allSpeakers": "All speakers",
  "viewerA.noCuesFound": "No cues found in this VTT file",
  "viewerA.noCuesBody":
    "The file loaded but no timed cues could be parsed. The raw contents are shown below for inspection.",
  "viewerA.noCuesMatchFilters": "No cues match your filters.",
  "viewerA.transcriptCopied": "Transcript copied to clipboard",
  "viewerA.copyTranscriptFailed": "Failed to copy transcript",
  "viewerA.copiedToClipboard": "Copied to clipboard",
  "viewerA.copyFailed": "Failed to copy",
  "viewerA.copyThisUtterance": "Copy this utterance",

  // XlsxViewer
  "viewerA.loadingWorkbook": "Loading workbook…",
  "viewerA.failedToOpenWorkbook": "Failed to open workbook: {{error}}",
  "viewerA.noSheets": "Workbook contains no sheets.",

  // YamlTomlViewer
  "viewerA.parseError": "Parse error: {{error}}",
  "viewerA.cannotRenderTree": "Cannot render tree — parse error above.",
  "viewerA.emptyDocument": "Empty document.",
} as Record<string, string>;
