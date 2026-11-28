import { useState, useCallback, useEffect, useRef, createContext, useContext, useMemo } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { open } from "@tauri-apps/plugin-dialog";
import {
  ChevronRight, ChevronDown, FolderOpen, Folder, FolderPlus,
  ChevronsDownUp, Search, X, FilePlus, Star, Pencil, Trash2,
  ExternalLink, Copy, Scissors, Clipboard, TerminalSquare, Locate,
  RefreshCw,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useFileStore } from "../../store/fileStore";
import { useStarredStore } from "../../store/starredStore";
import { useFileClipboardStore } from "../../store/fileClipboardStore";
import { useTreeStore } from "../../store/treeStore";
import { spawnTerminalForFolder } from "../../store/terminalStore";
import { getFileName, isOpenable, loadFileForOpen } from "../../utils/fileUtils";
import { FileIcon } from "../ui/FileIcon";
import { ContextMenu, ContextMenuItem, ContextMenuSeparator } from "../ui/ContextMenu";
import { showToast } from "../ui/Toast";
import { folderColor } from "../../utils/folderColors";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { useTranslation } from "@/i18n";
import type { FileEntry, FileInfo, WorkspaceFolder } from "../../types";

// ─── Reveal-handler registry ─────────────────────────────────────────────────
//
// `omnidoc:reveal-path` worked for breadcrumb clicks, but a button click that
// dispatches the same event with no handler registered (sidebar panel just
// switched, the active file isn't in any open folder, etc.) is silently a
// no-op — exactly the "does nothing" failure mode users hit. Each
// FolderSection also registers a direct callback here, keyed by its folder
// path, so the Focus Selected File button can resolve the owning folder
// itself, invoke the handler synchronously, and surface a toast when no
// folder claims the path.
const folderRevealHandlers = new Map<string, (path: string) => void>();

// ─── Types ────────────────────────────────────────────────────────────────────

interface NodeHandlers {
  expand: () => void;
  collapse: () => void;
}

interface GitStatusEntry {
  path: string;
  status: string;
}

interface InlineCreateState {
  parentPath: string;
  type: "file" | "folder";
}

interface TreeNavContextValue {
  focusedPath: string | null;
  setFocusedPath: (path: string | null) => void;
  nodeHandlersRef: React.MutableRefObject<Map<string, NodeHandlers>>;
  nodeRefreshersRef: React.MutableRefObject<Map<string, () => void>>;
  renamingPath: string | null;
  setRenamingPath: (path: string | null) => void;
  gitStatus: Map<string, string>;
  inlineCreate: InlineCreateState | null;
  setInlineCreate: (v: InlineCreateState | null) => void;
  refreshFolder: (folderPath: string) => void;
}

const TreeNavContext = createContext<TreeNavContextValue | null>(null);

// ─── Git status helpers ───────────────────────────────────────────────────────

function gitStatusStyle(status: string | undefined): React.CSSProperties {
  switch (status) {
    case "modified":  return { color: "#d19a66" };
    case "untracked": return { color: "#98c379" };
    case "staged":    return { color: "#61afef" };
    case "renamed":   return { color: "#c678dd" };
    case "deleted":   return { textDecoration: "line-through", opacity: 0.5 };
    case "ignored":   return { opacity: 0.35 };
    default:          return {};
  }
}

const GIT_PRIORITY = ["staged", "modified", "renamed", "untracked", "deleted", "ignored"];

function getFolderStatus(folderPath: string, gitStatus: Map<string, string>): string | undefined {
  let best: string | undefined;
  for (const [p, s] of gitStatus) {
    if (p.startsWith(folderPath + "/")) {
      if (best === undefined || GIT_PRIORITY.indexOf(s) < GIT_PRIORITY.indexOf(best)) {
        best = s;
      }
    }
  }
  return best;
}

// ─── Clipboard paste helper ──────────────────────────────────────────────────

/**
 * Resolve a unique destination path under `destFolder` for `sourceName`,
 * appending " (copy)", " (copy 2)", etc. on collisions.
 */
async function uniqueDestination(
  destFolder: string,
  sourceName: string
): Promise<string> {
  const dot = sourceName.lastIndexOf(".");
  // Treat dot files (".env") as having no extension.
  const hasExt = dot > 0;
  const base = hasExt ? sourceName.slice(0, dot) : sourceName;
  const ext = hasExt ? sourceName.slice(dot) : "";

  for (let i = 0; i < 1000; i++) {
    const suffix = i === 0 ? "" : i === 1 ? " (copy)" : ` (copy ${i})`;
    const candidate = `${destFolder}/${base}${suffix}${ext}`;
    const exists = await invoke<unknown>("get_file_info", { path: candidate })
      .then(() => true)
      .catch(() => false);
    if (!exists) return candidate;
  }
  throw new Error("Could not find a unique destination name");
}

interface PasteContext {
  refreshFolder: (path: string) => void;
  updateTabPath: (oldPath: string, newPath: string, newName: string) => void;
}

async function pasteInto(
  destFolder: string,
  ctx: PasteContext
): Promise<void> {
  const item = useFileClipboardStore.getState().item;
  if (!item) return;
  const sourceName = item.path.split(/[/\\]/).pop() ?? item.path;
  const target = await uniqueDestination(destFolder, sourceName);
  const targetName = target.split(/[/\\]/).pop() ?? target;

  if (item.mode === "copy") {
    await invoke("copy_path", { from: item.path, to: target });
    ctx.refreshFolder(destFolder);
  } else {
    // Cut → move
    await invoke("rename_path", { from: item.path, to: target });
    ctx.updateTabPath(item.path, target, targetName);
    const sourceParent = item.path.substring(0, item.path.lastIndexOf("/"));
    if (sourceParent && sourceParent !== destFolder) ctx.refreshFolder(sourceParent);
    ctx.refreshFolder(destFolder);
    useFileClipboardStore.getState().clear();
  }
}

// ─── Inline input (new file / new folder) ────────────────────────────────────

interface InlineInputProps {
  depth: number;
  type: "file" | "folder";
  onConfirm: (name: string) => void;
  onCancel: () => void;
}

function InlineInput({ depth, type, onConfirm, onCancel }: InlineInputProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const commit = () => {
    const trimmed = value.trim();
    if (trimmed) onConfirm(trimmed);
    else onCancel();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter")  { e.preventDefault(); commit(); }
    if (e.key === "Escape") { e.preventDefault(); onCancel(); }
  };

  return (
    <div className="tree-item" style={{ paddingLeft: 8 + depth * 14, gap: 5 }}>
      <span style={{ width: 14, flexShrink: 0 }} />
      {type === "folder" ? (
        <Folder size={15} style={{ color: "var(--color-accent)", opacity: 0.8, flexShrink: 0 }} />
      ) : (
        <FileIcon extension="" size={15} style={{ flexShrink: 0, opacity: 0.7 }} />
      )}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={onCancel}
        placeholder={t(type === "folder" ? "sidebarA.folderName" : "sidebarA.fileName")}
        style={{
          flex: 1, minWidth: 0,
          background: "var(--color-bg-inset)",
          border: "1px solid var(--color-accent)",
          borderRadius: "var(--radius-sm)",
          padding: "1px 4px",
          fontSize: 13,
          color: "var(--color-text)",
          fontFamily: "Inter, sans-serif",
          outline: "none",
        }}
      />
    </div>
  );
}

// ─── TreeNode ─────────────────────────────────────────────────────────────────

interface TreeNodeProps {
  entry: FileEntry;
  depth: number;
  parentPath?: string;
}

function TreeNode({ entry, depth, parentPath }: TreeNodeProps) {
  const { t } = useTranslation();
  const expanded = useTreeStore((s) => s.expandedFolders.has(entry.path));
  const setFolderExpanded = useTreeStore((s) => s.setFolderExpanded);
  const [children, setChildren] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const renameInputRef = useRef<HTMLInputElement>(null);

  const { openFile, tabs, activeTabId, updateTabPath, closeTabsByPath } = useFileStore();
  const { toggleStar, isStarred } = useStarredStore();
  const clipboardItem = useFileClipboardStore((s) => s.item);
  const clipboardCopy = useFileClipboardStore((s) => s.copy);
  const clipboardCut = useFileClipboardStore((s) => s.cut);
  const navCtx = useContext(TreeNavContext);

  const isActive   = tabs.some((t) => t.path === entry.path && t.id === activeTabId);
  const isFocused  = navCtx?.focusedPath === entry.path;
  const isRenaming = navCtx?.renamingPath === entry.path;
  const starred    = isStarred(entry.path);

  const fileStatus   = navCtx?.gitStatus.get(entry.path);
  const folderStatus = entry.is_dir ? getFolderStatus(entry.path, navCtx?.gitStatus ?? new Map()) : undefined;
  const effectiveStatus = fileStatus ?? folderStatus;
  const nameStyle = gitStatusStyle(effectiveStatus);

  const showInlineCreate = navCtx?.inlineCreate?.parentPath === entry.path;

  // Focus rename input when activated
  useEffect(() => {
    if (isRenaming) {
      setRenameValue(entry.name);
      setTimeout(() => { renameInputRef.current?.focus(); renameInputRef.current?.select(); }, 0);
    }
  }, [isRenaming, entry.name]);

  // ── directory child fetching ──────────────────────────────────────────────

  const fetchChildren = useCallback(async () => {
    try {
      const entries = await invoke<FileEntry[]>("list_directory", { path: entry.path });
      setChildren(entries);
    } catch {}
  }, [entry.path]);

  // Register refresh handler so parent can trigger it. If collapsed, we
  // invalidate the cached children so the next expand fetches fresh content
  // rather than showing a stale listing.
  useEffect(() => {
    if (!navCtx || !entry.is_dir) return;
    navCtx.nodeRefreshersRef.current.set(entry.path, () => {
      if (expanded) {
        fetchChildren();
      } else if (children.length > 0) {
        setChildren([]);
      }
    });
    return () => { navCtx.nodeRefreshersRef.current.delete(entry.path); };
  }, [entry.path, entry.is_dir, expanded, children.length, fetchChildren, navCtx]);

  const handleExpand = useCallback(async () => {
    if (!entry.is_dir) return;
    setFolderExpanded(entry.path, !expanded);
    // Yield a frame so React can commit the expansion and the fetch effect
    // below can re-register `nodeRefreshersRef` with the new closure value
    // before any caller (e.g. paste) triggers a follow-up refresh.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }, [entry.is_dir, entry.path, expanded, setFolderExpanded]);

  // Fetch children whenever this node is expanded but unloaded — covers the
  // initial click *and* the case where the file-explorer panel is remounted
  // (e.g. after a sidebar panel switch) with the expansion still in the
  // store. Both paths converge here so we can never double-fetch. `loading`
  // is intentionally omitted from the deps: it's only set by this effect, so
  // including it would cancel the in-flight fetch on the next tick.
  useEffect(() => {
    if (!entry.is_dir || !expanded || children.length > 0) return;
    let cancelled = false;
    setLoading(true);
    invoke<FileEntry[]>("list_directory", { path: entry.path })
      .then((entries) => { if (!cancelled) setChildren(entries); })
      .catch((err) => { if (!cancelled) console.error("Failed to list directory:", err); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.is_dir, entry.path, expanded, children.length]);

  const handleFileOpen = useCallback(async () => {
    if (entry.is_dir) { handleExpand(); return; }
    if (!isOpenable(entry.extension)) return;
    try {
      const { content, info } = await loadFileForOpen(entry.path, entry.extension);
      openFile(entry.path, entry.name, content, info);
    } catch (err) {
      console.error("Failed to open file:", err);
    }
  }, [entry, openFile, handleExpand]);

  // Register keyboard nav handlers
  useEffect(() => {
    if (!navCtx) return;
    navCtx.nodeHandlersRef.current.set(entry.path, {
      expand:   () => { if (!expanded) handleExpand(); },
      collapse: () => setFolderExpanded(entry.path, false),
    });
    return () => { navCtx.nodeHandlersRef.current.delete(entry.path); };
  }, [entry.path, expanded, handleExpand, navCtx, setFolderExpanded]);

  // ── context menu ─────────────────────────────────────────────────────────

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    navCtx?.setFocusedPath(entry.path);
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  // ── create new item inside this folder ───────────────────────────────────

  const handleNewItem = async (type: "file" | "folder") => {
    setContextMenu(null);
    if (!expanded) {
      await handleExpand();
    } else if (children.length === 0) {
      await fetchChildren();
      setFolderExpanded(entry.path, true);
    }
    navCtx?.setInlineCreate({ parentPath: entry.path, type });
  };

  const handleInlineConfirm = async (name: string) => {
    const type = navCtx!.inlineCreate!.type;
    const newPath = entry.path + "/" + name;
    navCtx?.setInlineCreate(null);
    try {
      if (type === "file") {
        await invoke("create_file", { path: newPath });
        await fetchChildren();
        const [content, info] = await Promise.all([
          invoke<string>("read_file", { path: newPath }),
          invoke<FileInfo>("get_file_info", { path: newPath }),
        ]);
        openFile(newPath, name, content, info);
      } else {
        await invoke("create_directory", { path: newPath });
        await fetchChildren();
      }
    } catch (err) {
      console.error("Failed to create:", err);
    }
  };

  // ── rename ───────────────────────────────────────────────────────────────

  const startRename = () => {
    setContextMenu(null);
    navCtx?.setRenamingPath(entry.path);
  };

  const commitRename = async () => {
    const newName = renameValue.trim();
    navCtx?.setRenamingPath(null);
    if (!newName || newName === entry.name) return;
    if (/[/\\:*?"<>|]/.test(newName)) return;
    const parent = parentPath
      ?? entry.path.substring(0, entry.path.lastIndexOf("/"));
    const newPath = parent + "/" + newName;
    try {
      await invoke("rename_path", { from: entry.path, to: newPath });
      updateTabPath(entry.path, newPath, newName);
      navCtx?.refreshFolder(parent);
    } catch (err) {
      console.error("Failed to rename:", err);
    }
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter")  { e.preventDefault(); commitRename(); }
    if (e.key === "Escape") { e.preventDefault(); navCtx?.setRenamingPath(null); }
  };

  // ── delete ───────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    setContextMenu(null);
    const kind = t(entry.is_dir ? "sidebarA.folder" : "sidebarA.file");
    const ok = window.confirm(t("sidebarA.deleteConfirm", { kind, name: entry.name }));
    if (!ok) return;
    try {
      await invoke("delete_path", { path: entry.path });
      closeTabsByPath(entry.path);
      if (parentPath) navCtx?.refreshFolder(parentPath);
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  // ── clipboard ────────────────────────────────────────────────────────────

  const handleCopy = () => {
    setContextMenu(null);
    clipboardCopy(entry.path);
  };

  const handleCut = () => {
    setContextMenu(null);
    clipboardCut(entry.path);
  };

  const handlePaste = async () => {
    setContextMenu(null);
    if (!clipboardItem || !navCtx) return;
    // Paste into this folder if it's a directory; otherwise into its parent.
    const dest = entry.is_dir
      ? entry.path
      : entry.path.substring(0, entry.path.lastIndexOf("/"));
    if (!dest) return;
    if (entry.is_dir && !expanded) await handleExpand();
    try {
      await pasteInto(dest, {
        refreshFolder: navCtx.refreshFolder,
        updateTabPath,
      });
    } catch (err) {
      console.error("Paste failed:", err);
      window.alert(
        t("sidebarA.pasteFailed", { message: err instanceof Error ? err.message : String(err) })
      );
    }
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      <div
        className={`tree-item ${isActive ? "selected" : ""} ${isFocused ? "focused" : ""}`}
        style={{ paddingLeft: 8 + depth * 14 }}
        onClick={() => { navCtx?.setFocusedPath(entry.path); if (!isRenaming) handleFileOpen(); }}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        data-context-menu
        data-tree-item
        data-path={entry.path}
        data-parent-path={parentPath ?? ""}
        data-is-dir={entry.is_dir ? "true" : "false"}
        data-expanded={expanded ? "true" : "false"}
      >
        {/* Expand arrow */}
        {entry.is_dir ? (
          <span style={{ display: "flex", alignItems: "center", color: "var(--color-text-muted)", flexShrink: 0 }}>
            {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </span>
        ) : (
          <span style={{ width: 14, flexShrink: 0 }} />
        )}

        {/* Icon */}
        {entry.is_dir ? (
          <span style={{ color: "var(--color-accent)", opacity: 0.8, flexShrink: 0 }}>
            {expanded ? <FolderOpen size={15} /> : <Folder size={15} />}
          </span>
        ) : (
          <FileIcon extension={entry.extension} size={15} style={{ flexShrink: 0, opacity: 0.7 }} />
        )}

        {/* Name or inline rename */}
        {isRenaming ? (
          <input
            ref={renameInputRef}
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={handleRenameKeyDown}
            onBlur={commitRename}
            onClick={(e) => e.stopPropagation()}
            style={{
              flex: 1, minWidth: 0,
              background: "var(--color-bg-inset)",
              border: "1px solid var(--color-accent)",
              borderRadius: "var(--radius-sm)",
              padding: "1px 4px",
              fontSize: 13,
              color: "var(--color-text)",
              fontFamily: "Inter, sans-serif",
              outline: "none",
            }}
          />
        ) : (
          <span className="tree-item-name" title={entry.path} style={nameStyle}>
            {entry.name}
          </span>
        )}

        {/* Star button — visible when hovered or already starred */}
        {!isRenaming && (hovered || starred) && (
          <button
            onClick={(e) => { e.stopPropagation(); toggleStar(entry.path); }}
            title={t(starred ? "sidebarA.removeStarred" : "sidebarA.addStarred")}
            style={{
              background: "none", border: "none",
              padding: "1px 2px", cursor: "pointer",
              color: starred ? "#d19a66" : "var(--color-text-muted)",
              display: "flex", alignItems: "center",
              borderRadius: "var(--radius-sm)",
              flexShrink: 0, marginLeft: "auto",
              opacity: starred ? 1 : 0.6,
            }}
          >
            <Star size={12} fill={starred ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      {/* Children (expanded or inline-create) */}
      <AnimatePresence initial={false}>
        {(expanded || showInlineCreate) && (
          <motion.div
            key="children"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{ overflow: "hidden" }}
          >
            {loading ? (
              <div style={{ paddingLeft: 8 + (depth + 1) * 14 + 18, paddingTop: 2, paddingBottom: 2, fontSize: 11, color: "var(--color-text-muted)" }}>
                {t("sidebarA.loading")}
              </div>
            ) : (
              <>
                {expanded && children.map((child) => (
                  <TreeNode
                    key={child.path}
                    entry={child}
                    depth={depth + 1}
                    parentPath={entry.path}
                  />
                ))}
                {showInlineCreate && (
                  <InlineInput
                    depth={depth + 1}
                    type={navCtx!.inlineCreate!.type}
                    onConfirm={handleInlineConfirm}
                    onCancel={() => navCtx?.setInlineCreate(null)}
                  />
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Context menu */}
      {contextMenu && (
        <ContextMenu x={contextMenu.x} y={contextMenu.y} onClose={() => setContextMenu(null)}>
          {!entry.is_dir && (
            <ContextMenuItem label={t("sidebarA.open")} onClick={() => { handleFileOpen(); setContextMenu(null); }} />
          )}
          {entry.is_dir && (
            <>
              <ContextMenuItem
                label={t("sidebarA.newFile")}
                icon={<FilePlus size={13} />}
                onClick={() => handleNewItem("file")}
              />
              <ContextMenuItem
                label={t("sidebarA.newFolder")}
                icon={<FolderPlus size={13} />}
                onClick={() => handleNewItem("folder")}
              />
              <ContextMenuItem
                label={t("sidebarA.openTerminalHere")}
                icon={<TerminalSquare size={13} />}
                onClick={() => {
                  void spawnTerminalForFolder(entry.path);
                  setContextMenu(null);
                }}
              />
              <ContextMenuSeparator />
            </>
          )}
          <ContextMenuItem label={t("sidebarA.cut")} icon={<Scissors size={13} />} onClick={handleCut} />
          <ContextMenuItem label={t("sidebarA.copy")} icon={<Copy size={13} />} onClick={handleCopy} />
          {clipboardItem && (
            <ContextMenuItem
              label={entry.is_dir ? t("sidebarA.pasteInto", { name: entry.name }) : t("sidebarA.paste")}
              icon={<Clipboard size={13} />}
              onClick={handlePaste}
            />
          )}
          <ContextMenuSeparator />
          <ContextMenuItem label={t("sidebarA.rename")} icon={<Pencil size={13} />} onClick={startRename} />
          <ContextMenuItem label={t("sidebarA.delete")} icon={<Trash2 size={13} />} danger onClick={handleDelete} />
          <ContextMenuSeparator />
          <ContextMenuItem
            label={t(starred ? "sidebarA.removeStarred" : "sidebarA.addStarred")}
            icon={<Star size={13} />}
            onClick={() => { toggleStar(entry.path); setContextMenu(null); }}
          />
          <ContextMenuSeparator />
          <ContextMenuItem
            label={t("sidebarA.showInFolder")}
            icon={<ExternalLink size={13} />}
            onClick={() => {
              invoke("show_in_folder", { path: entry.path }).catch((err) =>
                console.error("show_in_folder failed:", err)
              );
              setContextMenu(null);
            }}
          />
          <ContextMenuSeparator />
          <ContextMenuItem label={t("sidebarA.copyPath")} onClick={() => { navigator.clipboard.writeText(entry.path); setContextMenu(null); }} />
          <ContextMenuItem label={t("sidebarA.copyName")} onClick={() => { navigator.clipboard.writeText(entry.name); setContextMenu(null); }} />
        </ContextMenu>
      )}
    </>
  );
}

// ─── Search result row (unchanged) ───────────────────────────────────────────

interface SearchResultRowProps {
  entry: FileEntry;
  rootFolder: string;
}

function SearchResultRow({ entry, rootFolder }: SearchResultRowProps) {
  const { openFile, tabs, activeTabId } = useFileStore();
  const isActive = tabs.some((t) => t.path === entry.path && t.id === activeTabId);

  const relPath = entry.path.startsWith(rootFolder)
    ? entry.path.slice(rootFolder.length).replace(/^[/\\]/, "")
    : entry.path;
  const sep = relPath.includes("/") ? "/" : "\\";
  const dirPart = relPath.includes(sep)
    ? relPath.substring(0, relPath.lastIndexOf(sep))
    : "";

  const handleOpen = async () => {
    if (!isOpenable(entry.extension)) return;
    try {
      const { content, info } = await loadFileForOpen(entry.path, entry.extension);
      openFile(entry.path, entry.name, content, info);
    } catch (err) {
      console.error("Failed to open file:", err);
    }
  };

  return (
    <div
      className={`tree-item ${isActive ? "selected" : ""}`}
      style={{ paddingLeft: 8, flexDirection: "column", alignItems: "flex-start", gap: 1, paddingTop: 5, paddingBottom: 5 }}
      onClick={handleOpen}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
        <FileIcon extension={entry.extension} size={13} style={{ flexShrink: 0, opacity: 0.7 }} />
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13 }}>
          {entry.name}
        </span>
      </div>
      {dirPart && (
        <span style={{ fontSize: 11, color: "var(--color-text-muted)", paddingLeft: 19, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
          {dirPart}
        </span>
      )}
    </div>
  );
}

async function searchFiles(dir: string, query: string, depth = 0): Promise<FileEntry[]> {
  if (depth > 5) return [];
  try {
    const entries = await invoke<FileEntry[]>("list_directory", { path: dir });
    const results: FileEntry[] = [];
    for (const entry of entries) {
      if (!entry.is_dir && entry.name.toLowerCase().includes(query.toLowerCase())) results.push(entry);
      if (entry.is_dir && results.length < 100) {
        const sub = await searchFiles(entry.path, query, depth + 1);
        results.push(...sub);
      }
      if (results.length >= 100) break;
    }
    return results;
  } catch { return []; }
}

// ─── Starred section ──────────────────────────────────────────────────────────

interface StarredSectionProps {
  starredPaths: string[];
  onToggleStar: (path: string) => void;
}

function StarredSection({ starredPaths, onToggleStar }: StarredSectionProps) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const { openFile, tabs, activeTabId } = useFileStore();

  const handleOpen = async (path: string) => {
    const name = getFileName(path);
    const ext = path.split(".").pop()?.toLowerCase();
    if (!isOpenable(ext)) return;
    try {
      const { content, info } = await loadFileForOpen(path, ext);
      openFile(path, name, content, info);
    } catch {}
  };

  if (starredPaths.length === 0) return null;

  return (
    <div style={{ borderBottom: "1px solid var(--color-border-muted)", marginBottom: 4, paddingBottom: 4 }}>
      {/* Section header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        style={{
          width: "100%", background: "none", border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 4,
          padding: "3px 8px",
          fontSize: 11, fontWeight: 600, letterSpacing: "0.05em",
          textTransform: "uppercase", color: "var(--color-text-muted)",
        }}
      >
        <Star size={11} fill="currentColor" style={{ color: "#d19a66", opacity: 0.9 }} />
        <span style={{ flex: 1, textAlign: "left" }}>{t("sidebarA.starred")}</span>
        {collapsed ? <ChevronRight size={12} /> : <ChevronDown size={12} />}
      </button>

      {/* Starred items */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{ overflow: "hidden" }}
          >
            {starredPaths.map((path) => {
              const name = getFileName(path);
              const ext = path.split(".").pop()?.toLowerCase();
              const isActive = tabs.some((t) => t.path === path && t.id === activeTabId);
              return (
                <div
                  key={path}
                  className={`tree-item ${isActive ? "selected" : ""}`}
                  style={{ paddingLeft: 8 }}
                  onClick={() => handleOpen(path)}
                  title={path}
                >
                  <span style={{ width: 14, flexShrink: 0 }} />
                  <FileIcon extension={ext} size={15} style={{ flexShrink: 0, opacity: 0.7 }} />
                  <span className="tree-item-name">{name}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleStar(path); }}
                    title={t("sidebarA.removeStarred")}
                    style={{
                      background: "none", border: "none", padding: "1px 2px",
                      cursor: "pointer", color: "#d19a66",
                      display: "flex", alignItems: "center",
                      borderRadius: "var(--radius-sm)",
                      flexShrink: 0, marginLeft: "auto",
                    }}
                  >
                    <Star size={12} fill="currentColor" />
                  </button>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Global Explorer toolbar ─────────────────────────────────────────────────

/**
 * Workspace-wide actions that aren't tied to a single folder section.
 *
 * The Focus Selected File button used to fire `omnidoc:reveal-path` and trust
 * that some FolderSection would respond. When the active tab lived outside
 * every open folder, or the listener wasn't registered yet, the click was a
 * silent no-op. We now resolve the owning folder up front, invoke its reveal
 * handler directly, and surface a toast when the file can't be located.
 */
function ExplorerToolbar() {
  const { t } = useTranslation();
  const activeTabId = useFileStore((s) => s.activeTabId);
  const hasActive = activeTabId !== null;

  const handleFocusSelected = () => {
    const state = useFileStore.getState();
    const active = state.getActiveTab();
    if (!active?.path) return;

    // Prefer the tab's stored folderPath; fall back to a longest-prefix match
    // for legacy tabs that pre-date the folderPath field.
    const owning =
      state.folders.find((f) => f.path === active.folderPath) ??
      state.folders
        .filter(
          (f) =>
            active.path === f.path ||
            active.path.startsWith(f.path + "/") ||
            active.path.startsWith(f.path + "\\"),
        )
        .sort((a, b) => b.path.length - a.path.length)[0];

    if (!owning) {
      showToast({
        type: "warning",
        message: t("sidebarA.activeFileNotInWorkspace"),
      });
      return;
    }

    const reveal = folderRevealHandlers.get(owning.path);
    if (reveal) {
      reveal(active.path);
    } else {
      // Fallback while the folder section is mid-mount — let the event bus
      // catch up. The listener registers in the same render that mounts the
      // section, so this path is rarely hit but worth keeping.
      window.dispatchEvent(
        new CustomEvent("omnidoc:reveal-path", { detail: { path: active.path } }),
      );
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 2,
        padding: "2px 6px",
        borderBottom: "1px solid var(--color-border-muted)",
      }}
    >
      <button
        onClick={handleFocusSelected}
        disabled={!hasActive}
        title={t("sidebarA.focusSelectedFile")}
        style={{
          background: "none",
          border: "none",
          padding: "3px 4px",
          cursor: hasActive ? "pointer" : "default",
          color: "var(--color-text-muted)",
          opacity: hasActive ? 1 : 0.4,
          display: "flex",
          alignItems: "center",
          borderRadius: "var(--radius-sm)",
        }}
        onMouseEnter={(e) => {
          if (hasActive) (e.currentTarget as HTMLElement).style.color = "var(--color-text)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)";
        }}
      >
        <Locate size={13} />
      </button>
    </div>
  );
}

// ─── FileTree (root): multi-folder workspace ─────────────────────────────────

/**
 * Top-level sidebar component. Renders a starred section, then one
 * `<FolderSection>` per open workspace folder, and an "Add Folder" affordance.
 * The empty state matches the legacy single-folder experience.
 */
export function FileTree() {
  const { t } = useTranslation();
  const folders = useFileStore((s) => s.folders);
  const addFolder = useFileStore((s) => s.addFolder);
  const replaceFolders = useFileStore((s) => s.replaceFolders);
  const { starredPaths, toggleStar } = useStarredStore();

  const handleOpenFolder = async () => {
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected === "string") {
      // Fresh workspace: closes existing tabs per contract.
      replaceFolders([selected]);
    }
  };

  const handleAddFolder = async () => {
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected === "string") {
      await addFolder(selected);
    }
  };

  if (folders.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: 16, gap: 12, color: "var(--color-text-muted)", fontSize: 13, textAlign: "center" }}>
        <FolderPlus size={32} strokeWidth={1.5} />
        <div>{t("sidebarA.noFolderOpen")}</div>
        <button
          onClick={handleOpenFolder}
          style={{ background: "var(--color-accent)", color: "var(--color-accent-fg)", border: "none", borderRadius: "var(--radius)", padding: "6px 14px", cursor: "pointer", fontSize: 13, fontFamily: "Inter, sans-serif" }}
        >
          {t("sidebarA.openFolder")}
        </button>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
      {/* Global Explorer toolbar */}
      <ExplorerToolbar />

      {/* Starred items shared across all folders */}
      <StarredSection starredPaths={starredPaths} onToggleStar={toggleStar} />

      {/* One section per open workspace folder. Each section is isolated
          behind its own ErrorBoundary so a render failure on one folder
          (bad path, watcher crash, listing error) cannot take down the
          rest of the sidebar — let alone the whole React tree. */}
      {folders.map((folder) => (
        <ErrorBoundary
          key={folder.path}
          label={t("sidebarA.folderSectionFailed", { name: folder.name || folder.path })}
        >
          <FolderSection folder={folder} />
        </ErrorBoundary>
      ))}

      {/* Add Folder affordance — adds a folder without closing tabs */}
      <button
        onClick={handleAddFolder}
        title={t("sidebarA.addToWorkspaceTitle")}
        style={{
          margin: "6px 8px 10px",
          padding: "5px 8px",
          background: "transparent",
          border: "1px dashed var(--color-border-muted)",
          borderRadius: "var(--radius-sm)",
          color: "var(--color-text-muted)",
          cursor: "pointer",
          fontSize: 12,
          fontFamily: "Inter, sans-serif",
          display: "flex",
          alignItems: "center",
          gap: 6,
          justifyContent: "center",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--color-text)";
          (e.currentTarget as HTMLElement).style.borderColor = "var(--color-accent)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)";
          (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border-muted)";
        }}
      >
        <FolderPlus size={12} />
        {t("sidebarA.addToWorkspaceTitle")}
      </button>
    </div>
  );
}

// ─── FolderSection: one open workspace folder ───────────────────────────────

interface FolderSectionProps {
  folder: WorkspaceFolder;
}

function FolderSection({ folder }: FolderSectionProps) {
  const { t } = useTranslation();
  const currentFolder = folder.path;
  const tree = folder.tree;
  const setFolderTree = useFileStore((s) => s.setFolderTree);
  const setFolderCollapsed = useFileStore((s) => s.setFolderCollapsed);
  const removeFolder = useFileStore((s) => s.removeFolder);
  const collapseAllUnder = useTreeStore((s) => s.collapseAllUnder);

  const [query, setQuery]                 = useState("");
  const [searchResults, setSearchResults] = useState<FileEntry[]>([]);
  const [isSearching, setIsSearching]     = useState(false);
  const [focusedPath, setFocusedPath]     = useState<string | null>(null);
  const [renamingPath, setRenamingPath]   = useState<string | null>(null);
  const [inlineCreate, setInlineCreate]   = useState<InlineCreateState | null>(null);
  const [gitStatus, setGitStatus]         = useState<Map<string, string>>(new Map());

  const nodeHandlersRef   = useRef<Map<string, NodeHandlers>>(new Map());
  const nodeRefreshersRef = useRef<Map<string, () => void>>(new Map());
  const treeContainerRef  = useRef<HTMLDivElement>(null);
  const searchInputRef    = useRef<HTMLInputElement>(null);

  const { closeTabsByPath } = useFileStore();

  // ── refresh helpers ───────────────────────────────────────────────────────

  const refreshRoot = useCallback(() => {
    if (!currentFolder) return;
    invoke<FileEntry[]>("list_directory", { path: currentFolder })
      .then((entries) => setFolderTree(currentFolder, entries))
      .catch(console.error);
  }, [currentFolder, setFolderTree]);

  const refreshFolder = useCallback((folderPath: string) => {
    if (folderPath === currentFolder) {
      refreshRoot();
    } else {
      nodeRefreshersRef.current.get(folderPath)?.();
    }
  }, [currentFolder, refreshRoot]);

  // Re-list the root AND invalidate every mounted subfolder. Used by the
  // manual refresh button and by the Claude hook listener — the fs-watcher
  // alone misses rapid create-dir-then-create-file-inside bursts.
  const refreshAll = useCallback(() => {
    refreshRoot();
    for (const refresh of nodeRefreshersRef.current.values()) {
      try { refresh(); } catch { /* per-node errors shouldn't stop the rest */ }
    }
  }, [refreshRoot]);

  // Stable ref so the watcher effect below can call the latest refreshFolder
  // without needing to re-subscribe (and re-register the Rust-side watcher).
  const refreshFolderRef = useRef(refreshFolder);
  useEffect(() => { refreshFolderRef.current = refreshFolder; }, [refreshFolder]);

  const refreshAllRef = useRef(refreshAll);
  useEffect(() => { refreshAllRef.current = refreshAll; }, [refreshAll]);

  // ── folder watcher: drives both git status and file-tree refreshes ────────
  //
  // Strategy:
  //   1. Register a recursive folder watcher on the Rust side that emits
  //      `git-folder-changed` for create/modify/remove events (minus noisy
  //      paths like `node_modules` and the entire `.git/` directory). The
  //      watcher runs for every workspace folder, not just git repos — the
  //      tree still needs to refresh when files appear/disappear externally.
  //   2. On each event, schedule a file-tree refresh (re-list parent dir)
  //      and, if the folder is a git repo, also schedule a git-status
  //      refresh. Both are debounced.
  //   3. Keep a slow safety interval on the git-status side to catch the
  //      rare event the watcher misses (network-triggered state, etc.).
  //      We deliberately keep this long: with many worktrees open this
  //      runs once per workspace folder and adds up.

  useEffect(() => {
    if (!currentFolder) {
      setGitStatus(new Map());
      return;
    }

    let cancelled = false;
    let isRepo = false;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let treeDebounceTimer: ReturnType<typeof setTimeout> | null = null;
    let safetyInterval: ReturnType<typeof setInterval> | null = null;
    let unlisten: (() => void) | null = null;
    let watching = false;

    const refresh = async () => {
      try {
        const entries = await invoke<GitStatusEntry[]>("get_git_status", {
          folder: currentFolder,
        });
        if (cancelled) return;
        const map = new Map<string, string>();
        for (const e of entries) map.set(e.path, e.status);
        setGitStatus(map);
      } catch {
        /* ignore — transient (e.g., folder just unmounted) */
      }
    };

    const scheduleRefresh = () => {
      if (!isRepo) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refresh, 500);
    };

    // File-tree refresh: when something changes on disk, re-list the parent
    // directory so newly created / renamed / deleted entries show up without
    // the user having to manually refresh. Parents are batched across a short
    // debounce window to coalesce bursts (e.g. save-triggered modify storms).
    const pendingTreeParents = new Set<string>();
    const scheduleTreeRefresh = (changedPath: string) => {
      const normalized = changedPath.replace(/\\/g, "/");
      const lastSlash = normalized.lastIndexOf("/");
      if (lastSlash <= 0) return;
      pendingTreeParents.add(normalized.substring(0, lastSlash));
      if (treeDebounceTimer) clearTimeout(treeDebounceTimer);
      treeDebounceTimer = setTimeout(() => {
        if (cancelled) return;
        for (const p of pendingTreeParents) refreshFolderRef.current(p);
        pendingTreeParents.clear();
      }, 200);
    };

    (async () => {
      // Clear any stale status from a previous folder while we check.
      setGitStatus(new Map());

      // Register the folder watcher unconditionally — it drives BOTH git
      // status refreshes (when applicable) and file-tree refreshes. Non-git
      // folders still need tree refreshes when files are created / removed
      // externally. Subscribe first, then ask Rust to watch, so we don't
      // miss events fired between watch-start and subscribe.
      try {
        const un = await listen<{ folder: string; path: string }>(
          "git-folder-changed",
          (event) => {
            if (event.payload.folder !== currentFolder) return;
            scheduleRefresh();
            scheduleTreeRefresh(event.payload.path);
          },
        );
        if (cancelled) {
          un();
          return;
        }
        unlisten = un;

        await invoke("watch_git_folder", { folder: currentFolder });
        watching = true;
      } catch (err) {
        console.warn("folder watcher failed, falling back to poll:", err);
      }

      try {
        isRepo = await invoke<boolean>("is_git_repo", { folder: currentFolder });
      } catch {
        isRepo = false;
      }
      if (cancelled || !isRepo) return;

      // Initial git-status fetch (only for repos).
      await refresh();
      if (cancelled) return;

      // Safety poll — fires only when the watcher misses something
      // (e.g. remote-driven branch updates). Kept deliberately slow because
      // this interval runs *per workspace folder*, and with several
      // worktrees open the per-folder cost compounds quickly.
      safetyInterval = setInterval(refresh, 120_000);
    })();

    return () => {
      cancelled = true;
      if (debounceTimer) clearTimeout(debounceTimer);
      if (treeDebounceTimer) clearTimeout(treeDebounceTimer);
      if (safetyInterval) clearInterval(safetyInterval);
      unlisten?.();
      if (watching) {
        invoke("unwatch_git_folder", { folder: currentFolder }).catch(() => {});
      }
    };
  }, [currentFolder]);

  // ── Claude hook listener: refresh tree after any tool use ────────────────
  //
  // The fs-watcher alone is unreliable when Claude creates a directory and
  // files inside it in rapid succession — child TreeNodes haven't mounted
  // yet when the watcher debounce fires, so the per-node refreshers aren't
  // registered. Listening on the Claude hook channel gives us a direct,
  // reliable trigger: after every PostToolUse / Stop / SubagentStop event,
  // re-list the root and all mounted subfolders. Debounced to coalesce
  // rapid-fire tool bursts (MultiEdit, chained Writes, etc.).

  useEffect(() => {
    if (!currentFolder) return;
    let cancelled = false;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let unlisten: (() => void) | null = null;

    const schedule = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (!cancelled) refreshAllRef.current();
      }, 250);
    };

    (async () => {
      try {
        const un = await listen<Record<string, unknown>>("claude:hook", (event) => {
          const body = event.payload;
          if (!body || typeof body !== "object") return;
          const name = (body as { hook_event_name?: string }).hook_event_name;
          if (name === "PostToolUse" || name === "Stop" || name === "SubagentStop") {
            schedule();
          }
        });
        if (cancelled) { un(); return; }
        unlisten = un;
      } catch (err) {
        console.warn("claude:hook listener failed:", err);
      }
    })();

    return () => {
      cancelled = true;
      if (debounceTimer) clearTimeout(debounceTimer);
      unlisten?.();
    };
  }, [currentFolder]);

  // ── file search ───────────────────────────────────────────────────────────

  useEffect(() => {
    if (!query.trim() || !currentFolder) { setSearchResults([]); return; }
    setIsSearching(true);
    const timer = setTimeout(async () => {
      const results = await searchFiles(currentFolder, query.trim());
      setSearchResults(results);
      setIsSearching(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, currentFolder]);

  useEffect(() => { setFocusedPath(null); }, [query]);

  // ── load tree on folder change ────────────────────────────────────────────

  useEffect(() => {
    if (currentFolder && tree.length === 0) {
      invoke<FileEntry[]>("list_directory", { path: currentFolder })
        .then((entries) => setFolderTree(currentFolder, entries))
        .catch(console.error);
    }
  }, [currentFolder, tree.length, setFolderTree]);

  // ── reveal-path event: expand folders and scroll to a path ────────────────

  useEffect(() => {
    if (!currentFolder) return;

    const reveal = async (targetPath: string) => {
      // Strict prefix check so e.g. `/a/foo` doesn't claim `/a/foobar/x`.
      const inFolder =
        targetPath === currentFolder ||
        targetPath.startsWith(currentFolder + "/") ||
        targetPath.startsWith(currentFolder + "\\");
      if (!inFolder) return;

      // Child TreeNodes are unmounted while the section is collapsed — nothing
      // to expand or scroll to. Expand the section first and wait a tick for
      // the initial mount so deeper handlers can register.
      const folderState = useFileStore
        .getState()
        .folders.find((f) => f.path === currentFolder);
      if (folderState?.collapsed) {
        setFolderCollapsed(currentFolder, false);
        await new Promise((r) => setTimeout(r, 80));
      }

      const rel = targetPath.slice(currentFolder.length).replace(/^[/\\]/, "");
      const parts = rel ? rel.split(/[/\\]/).filter(Boolean) : [];

      // Use the same separator the workspace folder uses, so `accum` matches
      // entry.path on Windows (where Tauri returns paths with `\`).
      const sep =
        currentFolder.includes("\\") && !currentFolder.includes("/") ? "\\" : "/";

      // Walk from root, expanding each intermediate folder in sequence.
      let accum = currentFolder;
      for (const part of parts) {
        accum = accum + sep + part;
        const handlers = nodeHandlersRef.current.get(accum);
        if (handlers) {
          handlers.expand();
          // Wait a tick for children to render/load so deeper handlers register.
          await new Promise((r) => setTimeout(r, 60));
        }
      }

      // Scroll the target into view if present.
      setTimeout(() => {
        const el = treeContainerRef.current?.querySelector<HTMLElement>(
          `[data-path="${CSS.escape(targetPath)}"]`
        );
        if (el) {
          el.scrollIntoView({ block: "center", behavior: "smooth" });
          setFocusedPath(targetPath);
        }
      }, 80);
    };

    // Direct registration — used by the Explorer toolbar's Focus Selected File
    // button after it resolves the owning folder itself.
    folderRevealHandlers.set(currentFolder, (path) => { void reveal(path); });

    // Window CustomEvent — kept for breadcrumb segment clicks and any future
    // callers that don't know which folder owns the path up front.
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<{ path: string }>).detail;
      if (!detail?.path) return;
      void reveal(detail.path);
    };
    window.addEventListener("omnidoc:reveal-path", handler);

    return () => {
      window.removeEventListener("omnidoc:reveal-path", handler);
      // Only delete our own entry; a remount may have already replaced it.
      const current = folderRevealHandlers.get(currentFolder);
      if (current) folderRevealHandlers.delete(currentFolder);
    };
  }, [currentFolder, setFolderCollapsed]);

  // ── keyboard navigation ───────────────────────────────────────────────────

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    const navKeys = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Enter", "Home", "End"];
    const isNav = navKeys.includes(e.key);
    const isAction = e.key === "F2" || e.key === "Delete" || e.key === "Backspace";
    const isMod = e.ctrlKey || e.metaKey;
    const isClipboard =
      isMod && !e.shiftKey && !e.altKey && ["c", "x", "v"].includes(e.key.toLowerCase());
    if (!isNav && !isAction && !isClipboard) return;

    const container = treeContainerRef.current;
    if (!container) return;

    // Ctrl/Cmd + C / X / V — file clipboard. Skip when the user is typing
    // in an input (search box, rename field) so regular text shortcuts work.
    const target = e.target as HTMLElement | null;
    const inEditableField =
      target?.tagName === "INPUT" ||
      target?.tagName === "TEXTAREA" ||
      target?.isContentEditable === true;
    if (isClipboard && inEditableField) return;
    if (isClipboard) {
      const key = e.key.toLowerCase();
      if ((key === "c" || key === "x") && focusedPath) {
        e.preventDefault();
        const store = useFileClipboardStore.getState();
        if (key === "c") store.copy(focusedPath);
        else store.cut(focusedPath);
        return;
      }
      if (key === "v") {
        const item = useFileClipboardStore.getState().item;
        if (!item) return;
        e.preventDefault();
        let dest = currentFolder ?? "";
        if (focusedPath) {
          const el = container.querySelector<HTMLElement>(
            `[data-path="${CSS.escape(focusedPath)}"]`
          );
          if (el) {
            const isDir = el.dataset.isDir === "true";
            dest = isDir
              ? focusedPath
              : focusedPath.substring(0, focusedPath.lastIndexOf("/"));
          }
        }
        if (!dest) return;
        pasteInto(dest, {
          refreshFolder,
          updateTabPath: useFileStore.getState().updateTabPath,
        }).catch((err) => {
          console.error("Paste failed:", err);
          window.alert(
            t("sidebarA.pasteFailed", { message: err instanceof Error ? err.message : String(err) })
          );
        });
        return;
      }
      return;
    }

    // F2 — rename focused item
    if (e.key === "F2") {
      e.preventDefault();
      if (focusedPath) setRenamingPath(focusedPath);
      return;
    }

    // Delete / Backspace — delete focused item
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      if (!focusedPath) return;
      const el = container.querySelector<HTMLElement>(`[data-path="${CSS.escape(focusedPath)}"]`);
      if (!el) return;
      const isDir = el.dataset.isDir === "true";
      const name  = focusedPath.split("/").pop() ?? focusedPath;
      const ok = window.confirm(
        t("sidebarA.deleteConfirm", { kind: t(isDir ? "sidebarA.folder" : "sidebarA.file"), name })
      );
      if (!ok) return;
      invoke("delete_path", { path: focusedPath })
        .then(() => {
          closeTabsByPath(focusedPath);
          const parentPath = el.dataset.parentPath ?? "";
          if (parentPath) refreshFolder(parentPath);
          else refreshRoot();
          setFocusedPath(null);
        })
        .catch(console.error);
      return;
    }

    e.preventDefault(); e.stopPropagation();
    const items = Array.from(container.querySelectorAll<HTMLElement>("[data-tree-item]"));
    if (items.length === 0) return;

    const currentIdx = focusedPath
      ? items.findIndex((el) => el.dataset.path === focusedPath)
      : -1;

    const focusItem = (el: HTMLElement) => {
      setFocusedPath(el.dataset.path ?? null);
      el.scrollIntoView({ block: "nearest" });
    };

    if (e.key === "ArrowDown") { focusItem(currentIdx < items.length - 1 ? items[currentIdx + 1] : items[0]); return; }
    if (e.key === "ArrowUp")   { focusItem(currentIdx > 0 ? items[currentIdx - 1] : items[items.length - 1]); return; }
    if (e.key === "Home")      { focusItem(items[0]); return; }
    if (e.key === "End")       { focusItem(items[items.length - 1]); return; }

    if (currentIdx === -1) return;
    const current    = items[currentIdx];
    const path       = current.dataset.path ?? "";
    const isDir      = current.dataset.isDir === "true";
    const isExpanded = current.dataset.expanded === "true";
    const parentPath = current.dataset.parentPath ?? "";

    if (e.key === "ArrowRight") {
      if (isDir && !isExpanded) nodeHandlersRef.current.get(path)?.expand();
      else if (isDir && isExpanded && currentIdx + 1 < items.length) focusItem(items[currentIdx + 1]);
      return;
    }
    if (e.key === "ArrowLeft") {
      if (isDir && isExpanded) nodeHandlersRef.current.get(path)?.collapse();
      else if (parentPath) {
        const parentEl = items.find((el) => el.dataset.path === parentPath);
        if (parentEl) focusItem(parentEl);
      }
      return;
    }
    if (e.key === "Enter") { current.click(); return; }
  }, [focusedPath, closeTabsByPath, refreshFolder, refreshRoot, currentFolder]);

  // ── inline create at root level ───────────────────────────────────────────

  const handleRootInlineConfirm = async (name: string) => {
    if (!currentFolder) return;
    const type = inlineCreate!.type;
    const newPath = currentFolder + "/" + name;
    setInlineCreate(null);
    try {
      if (type === "file") {
        await invoke("create_file", { path: newPath });
        refreshRoot();
        const [content, info] = await Promise.all([
          invoke<string>("read_file", { path: newPath }),
          invoke<FileInfo>("get_file_info", { path: newPath }),
        ]);
        useFileStore.getState().openFile(newPath, name, content, info);
      } else {
        await invoke("create_directory", { path: newPath });
        refreshRoot();
      }
    } catch (err) {
      console.error("Failed to create:", err);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────

  const folderName = folder.name || getFileName(currentFolder);
  const color = folderColor(folder.colorIndex);
  const isFiltered = query.trim().length > 0;
  const rootInlineCreate = inlineCreate?.parentPath === currentFolder;
  const collapsed = folder.collapsed;

  const treeNavContextValue = useMemo(
    () => ({ focusedPath, setFocusedPath, nodeHandlersRef, nodeRefreshersRef, renamingPath, setRenamingPath, gitStatus, inlineCreate, setInlineCreate, refreshFolder }),
    [focusedPath, renamingPath, gitStatus, inlineCreate, refreshFolder]
  );

  return (
    <TreeNavContext.Provider value={treeNavContextValue}>
      <div style={{ display: "flex", flexDirection: "column", borderBottom: "1px solid var(--color-border-muted)", borderLeft: `3px solid ${color.accent}`, paddingBottom: collapsed ? 0 : 6 }}>

        {/* Header: collapse toggle + color chip + folder name + action buttons + close */}
        <div style={{ padding: "4px 8px 6px", fontSize: 11, fontWeight: 600, color: "var(--color-text-muted)", letterSpacing: "0.05em", textTransform: "uppercase", background: color.tint, display: "flex", alignItems: "center", gap: 4 }}>
          {/* Collapse toggle */}
          <button
            onClick={() => setFolderCollapsed(currentFolder, !collapsed)}
            title={t(collapsed ? "sidebarA.expandFolder" : "sidebarA.collapseFolder")}
            style={{ background: "none", border: "none", padding: "2px 2px", cursor: "pointer", color: "var(--color-text-muted)", display: "flex", alignItems: "center", flexShrink: 0 }}
          >
            {collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
          </button>

          <FolderOpen size={13} style={{ flexShrink: 0, color: color.accent }} />
          <span title={currentFolder} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, color: "var(--color-text)" }}>
            {folderName}
          </span>

          {/* Open Terminal rooted in this folder */}
          <button
            onClick={() => { void spawnTerminalForFolder(currentFolder); }}
            title={t("sidebarA.openTerminalHere")}
            style={{ background: "none", border: "none", padding: "2px 3px", cursor: "pointer", color: "var(--color-text-muted)", display: "flex", alignItems: "center", borderRadius: "var(--radius-sm)", flexShrink: 0 }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)"; }}
          >
            <TerminalSquare size={13} />
          </button>

          {/* Manual refresh */}
          <button
            onClick={() => refreshAll()}
            title={t("sidebarA.refreshFolder")}
            style={{ background: "none", border: "none", padding: "2px 3px", cursor: "pointer", color: "var(--color-text-muted)", display: "flex", alignItems: "center", borderRadius: "var(--radius-sm)", flexShrink: 0 }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)"; }}
          >
            <RefreshCw size={13} />
          </button>

          {/* Collapse All children */}
          <button
            onClick={() => { collapseAllUnder(currentFolder); setFocusedPath(null); }}
            title={t("sidebarA.collapseAll")}
            style={{ background: "none", border: "none", padding: "2px 3px", cursor: "pointer", color: "var(--color-text-muted)", display: "flex", alignItems: "center", borderRadius: "var(--radius-sm)", flexShrink: 0 }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)"; }}
          >
            <ChevronsDownUp size={13} />
          </button>

          {/* Close folder */}
          <button
            onClick={() => removeFolder(currentFolder)}
            title={t("sidebarA.closeFolder")}
            style={{ background: "none", border: "none", padding: "2px 3px", cursor: "pointer", color: "var(--color-text-muted)", display: "flex", alignItems: "center", borderRadius: "var(--radius-sm)", flexShrink: 0 }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#cf222e"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--color-text-muted)"; }}
          >
            <X size={13} />
          </button>
        </div>

        <AnimatePresence initial={false}>
        {!collapsed && (
        <motion.div
          key="body"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.15 }}
          style={{ overflow: "hidden" }}
        >
        {/* Search input */}
        <div style={{ padding: "6px 6px 6px" }}>
          <div style={{ position: "relative" }}>
            <Search size={12} style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)", pointerEvents: "none" }} />
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("sidebarA.searchFiles")}
              style={{ width: "100%", boxSizing: "border-box", background: "var(--color-bg-inset)", border: "1px solid var(--color-border-muted)", borderRadius: "var(--radius-sm)", padding: "4px 24px", fontSize: 12, color: "var(--color-text)", fontFamily: "Inter, sans-serif", outline: "none" }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-accent)"; }}
              onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--color-border-muted)"; }}
            />
            {query && (
              <button onClick={() => setQuery("")} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--color-text-muted)", display: "flex", alignItems: "center" }}>
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* Tree area */}
        <div
          ref={treeContainerRef}
          style={{ outline: "none" }}
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          {/* Tree or search results */}
          {isFiltered ? (
            isSearching ? (
              <div style={{ padding: "8px 12px", fontSize: 12, color: "var(--color-text-muted)" }}>{t("sidebarA.searching")}</div>
            ) : searchResults.length === 0 ? (
              <div style={{ padding: "8px 12px", fontSize: 12, color: "var(--color-text-muted)" }}>{t("sidebarA.noFilesFound")}</div>
            ) : (
              searchResults.map((entry) => (
                <SearchResultRow key={entry.path} entry={entry} rootFolder={currentFolder} />
              ))
            )
          ) : (
            <>
              {tree.map((entry) => (
                <TreeNode key={entry.path} entry={entry} depth={0} parentPath={currentFolder} />
              ))}
              {rootInlineCreate && (
                <InlineInput
                  depth={0}
                  type={inlineCreate!.type}
                  onConfirm={handleRootInlineConfirm}
                  onCancel={() => setInlineCreate(null)}
                />
              )}
            </>
          )}
        </div>
        </motion.div>
        )}
        </AnimatePresence>
      </div>
    </TreeNavContext.Provider>
  );
}
