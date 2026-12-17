window.__ModuleLoader__.load({
  id: 'dsh-zhantai-question',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const {
      Fragment, useCallback, useEffect, useMemo, useRef, useState,
    } = React

    const NS = 'zhantaiQuestion'
    const APP_ID = 'dsh-zhantai-question'
    const BRIDGE_PORTS = Array.from({ length: 30 }, (_, index) => 17860 + index)
    const MAX_EDGE = 3200
    const POLL_MS = 650
    const MAX_POLL_MS = 15 * 60 * 1000

    const zh = {
      launch: '展台拍题',
      dialogTitle: '展台拍题',
      dialogSubtitle: '拍下题目，圈出关键，直接问 AI',
      close: '关闭',
      openCamera: '打开展台摄像头',
      chooseImage: '选择图片',
      replaceImage: '换一张',
      retake: '重新拍摄',
      retakeConfirm: '再点一次：丢弃圈画并重拍',
      initialTitle: '把题目拍清楚，圈出你要问的地方',
      initialDesc: '用展台摄像头拍照，或选择一张本地图片。圈画会直接画在图片上，和问题一起发给 AI。',
      privacyNote: '摄像头在独立窗口中打开；图片只会在你点击“发送给 AI”后进入当前对话。',
      preparing: '正在连接拍摄窗口…',
      waitingTitle: '请在拍摄窗口中拍下题目',
      waitingDesc: '拍好后会自动回到这里，不需要刷新。',
      reopenCamera: '重新打开拍摄窗口',
      cancel: '取消',
      waitingHint: '没有看到窗口？请检查 Edge 或 Chrome 是否弹出了新窗口。',
      cameraFailed: '无法打开拍摄窗口',
      cameraFailedDesc: '请确认电脑已安装 Microsoft Edge 或 Google Chrome，也可以改用本地图片。',
      waitingClosed: '拍摄窗口已关闭，没有收到照片。',
      waitingClosedDesc: '可以重新打开摄像头，或选择本地图片。',
      waitExpired: '本次拍摄已超时，请重新打开摄像头。',
      bridgeUnavailable: '找不到本机拍摄服务。请重新启用插件，或重启 DSH 后再试。',
      loadingImage: '正在读取照片…',
      imageCamera: '展台拍摄',
      imageFile: '本地图片',
      imageSize: '{size} 像素',
      toolLabel: '圈画标注',
      colorRed: '红色画笔',
      colorBlue: '蓝色画笔',
      colorYellow: '黄色荧光笔',
      sizeThin: '细',
      sizeMedium: '中',
      sizeThick: '粗',
      undo: '撤销',
      clear: '清空',
      drawHint: '用手指、触控笔或鼠标在题目上圈画',
      questionLabel: '想问 AI 什么？',
      questionPlaceholder: '例如：请讲解这道题，重点说明圈出的这一步为什么成立。',
      send: '发送给 AI',
      sending: '正在发送…',
      footerHint: '圈画是可选的：用触控笔、手指或鼠标圈出重点；不圈画也可以直接输入问题发送。',
      canvasKeyboardNote: '圈画为可选，不圈画也可以直接输入问题并发送。',
      imageReady: '照片已准备好。可以直接输入问题发送，也可以用触控笔、手指或鼠标圈画重点。',
      sendFailed: '发送失败：{message}',
      sendFailedGeneric: '消息没有发出去，请稍后重试；如果仍然失败，可以重启 DSH 再试。',
      imageLoadFailed: '无法读取这张图片，请换一张 JPG、PNG 或 WebP 图片。',
      notImage: '请选择图片文件。',
      sessionUnavailable: '当前对话已不可用，请重新打开会话后再试。',
      sentToast: '已发送给 AI，正在回答…',
      discardClose: '放弃当前照片、圈画和已输入的问题并关闭？',
      discardReplace: '换一张会丢弃当前圈画，继续吗？',
      cameraFailedKept: '未能打开拍摄窗口，已保留上一张照片和圈画。',
      waitingClosedKept: '拍摄窗口已关闭，已保留上一张照片和圈画。',
      waitExpiredKept: '等待拍摄超时，已保留上一张照片和圈画。',
      imageFailedKept: '无法读取新照片，已保留上一张照片和圈画。',
      waitingCancelledKept: '已取消拍摄，上一张照片和圈画已保留。',
    }

    const en = {
      launch: 'Document camera',
      dialogTitle: 'Document camera question',
      dialogSubtitle: 'Capture, mark up, and ask AI directly',
      close: 'Close',
      openCamera: 'Open document camera',
      chooseImage: 'Choose image',
      replaceImage: 'Replace image',
      retake: 'Retake',
      retakeConfirm: 'Click again to discard marks and retake',
      initialTitle: 'Capture the question and circle what you want to ask',
      initialDesc: 'Take a photo with the document camera or pick a local image. Your marks are drawn onto the picture and sent to AI with your question.',
      privacyNote: 'The camera opens in a separate window. The picture enters this conversation only when you choose “Send to AI”.',
      preparing: 'Opening the capture window…',
      waitingTitle: 'Take a photo in the capture window',
      waitingDesc: 'You will return here automatically after taking the photo.',
      reopenCamera: 'Reopen capture window',
      cancel: 'Cancel',
      waitingHint: 'Don’t see a window? Check whether Edge or Chrome opened one.',
      cameraFailed: 'Couldn’t open the capture window',
      cameraFailedDesc: 'Make sure Microsoft Edge or Google Chrome is installed, or choose a local image instead.',
      waitingClosed: 'The capture window closed without a photo.',
      waitingClosedDesc: 'Reopen the camera or choose a local image.',
      waitExpired: 'This capture timed out. Please open the camera again.',
      bridgeUnavailable: 'Couldn’t reach the local capture helper. Re-enable the plugin or restart DSH and try again.',
      loadingImage: 'Loading photo…',
      imageCamera: 'Document camera',
      imageFile: 'Local image',
      imageSize: '{size} px',
      toolLabel: 'Mark up',
      colorRed: 'Red pen',
      colorBlue: 'Blue pen',
      colorYellow: 'Yellow highlighter',
      sizeThin: 'Thin',
      sizeMedium: 'Medium',
      sizeThick: 'Thick',
      undo: 'Undo',
      clear: 'Clear',
      drawHint: 'Circle or write on the question with your finger, stylus, or mouse',
      questionLabel: 'What do you want to ask AI?',
      questionPlaceholder: 'Example: Explain this problem and focus on the circled step.',
      send: 'Send to AI',
      sending: 'Sending…',
      footerHint: 'Marking up is optional: circle key parts with a pen, finger, or mouse; you can also send a question without drawing.',
      canvasKeyboardNote: 'Marking up is optional; you can type a question and send without drawing.',
      imageReady: 'Photo ready. Type a question and send, or mark up the important parts with a pen, finger, or mouse.',
      sendFailed: 'Couldn’t send: {message}',
      sendFailedGeneric: 'The message could not be sent. Try again; if it keeps failing, restart DSH.',
      imageLoadFailed: 'Couldn’t read that image. Try a JPG, PNG, or WebP file.',
      notImage: 'Please choose an image file.',
      sessionUnavailable: 'This conversation is no longer available. Reopen it and try again.',
      sentToast: 'Sent to AI — answering now…',
      discardClose: 'Discard the photo, marks, and typed question and close?',
      discardReplace: 'Replacing the photo will discard your marks. Continue?',
      cameraFailedKept: 'The capture window didn’t open. Your previous photo and marks were kept.',
      waitingClosedKept: 'The capture window closed without a photo. Your previous photo and marks were kept.',
      waitExpiredKept: 'Capture timed out. Your previous photo and marks were kept.',
      imageFailedKept: 'Couldn’t read the new photo. Your previous photo and marks were kept.',
      waitingCancelledKept: 'Capture cancelled. Your previous photo and marks were kept.',
    }

    const CSS = `
.zht-launch {
  display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 10px;
  border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1, rgba(160,175,200,.22));
  background: transparent; color: var(--dsw-alias-label-secondary, #b8c2d1);
  font: inherit; font-size: 13px; font-weight: 500; line-height: 1; white-space: nowrap;
  cursor: pointer; transition: background .15s ease, color .15s ease, border-color .15s ease;
}
.zht-launch:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(255,255,255,.06));
  color: var(--dsw-alias-label-primary, #eef2f8);
  border-color: var(--dsw-alias-border-l2, rgba(160,175,200,.35));
}
.zht-launch:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4f87ff); outline-offset: 2px; }
.zht-launch svg { display: block; width: 16px; height: 16px; flex: none; }
@media (max-width: 720px) {
  .zht-launch { padding: 0 8px; }
  .zht-launch-label { display: none; }
}

.zht-mask {
  position: fixed; inset: 0; z-index: 2147483000; box-sizing: border-box;
  display: flex; align-items: center; justify-content: center; padding: 20px;
  background: rgba(3, 7, 15, .62);
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif;
}
.zht-dialog {
  --zht-brand: var(--dsw-alias-state-business-primary, #4f87ff);
  --zht-text: var(--dsw-alias-label-primary, #eef3fb);
  --zht-muted: var(--dsw-alias-label-secondary, #9ba9c0);
  --zht-border: var(--dsw-alias-border-l1, rgba(160,175,200,.2));
  --zht-border-strong: var(--dsw-alias-border-l2, rgba(160,175,200,.36));
  --zht-panel: var(--dsw-alias-bg-layer-2, #1a2230);
  --zht-danger: var(--dsw-alias-state-error-primary, #ff6b62);
  --zht-ok: var(--dsw-alias-state-success-primary, #42d39b);
  position: relative; width: min(1480px, 100%); height: min(1120px, 100%); max-height: 100%;
  display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box;
  border-radius: 22px; border: 1px solid var(--zht-border-strong);
  background: var(--dsw-alias-bg-layer-1, #121923); color: var(--zht-text);
  box-shadow: 0 32px 110px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.035);
  outline: none; animation: zht-pop .16s ease-out;
}
@keyframes zht-pop { from { opacity: 0; transform: translateY(8px) scale(.992); } to { opacity: 1; transform: none; } }
.zht-head { flex: none; display: flex; align-items: flex-start; gap: 16px; padding: 20px 24px 14px; }
.zht-head-text { min-width: 0; flex: 1; }
.zht-head h2 { margin: 0; font-size: 23px; line-height: 1.25; font-weight: 700; letter-spacing: .01em; }
.zht-head p { margin: 5px 0 0; font-size: 13.5px; line-height: 1.5; color: var(--zht-muted); }
.zht-close {
  flex: none; width: 44px; height: 44px; display: grid; place-items: center; padding: 0;
  border-radius: 11px; border: 1px solid transparent; background: transparent;
  color: var(--zht-muted); cursor: pointer; transition: background .15s ease, color .15s ease;
}
.zht-close:hover:not(:disabled) { background: var(--zht-panel); color: var(--zht-text); }
.zht-close:disabled { opacity: .4; cursor: default; }
.zht-close svg { width: 20px; height: 20px; }
.zht-main { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0 24px; overflow: hidden; }

.zht-empty {
  flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; gap: 0; padding: 26px 24px 32px; box-sizing: border-box;
  border: 1px dashed var(--zht-border-strong); border-radius: 18px; overflow-y: auto;
  background: radial-gradient(760px 300px at 50% 0%, color-mix(in srgb, var(--zht-brand) 9%, transparent), transparent 72%);
}
.zht-empty-art { width: 148px; height: 124px; flex: none; margin-bottom: 6px; }
.zht-empty-title { margin: 0; font-size: 23px; line-height: 1.35; font-weight: 700; letter-spacing: .01em; }
.zht-empty-desc { margin: 9px 0 0; max-width: 600px; font-size: 14.5px; line-height: 1.65; color: var(--zht-muted); }
.zht-empty-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; margin-top: 18px; }
.zht-empty-note { display: flex; align-items: flex-start; justify-content: center; gap: 6px; margin-top: 16px; max-width: 560px; color: var(--zht-muted); font-size: 12.5px; line-height: 1.55; }
.zht-empty-note svg { flex: none; width: 15px; height: 15px; margin-top: 2px; }
.zht-wait-hint { margin-top: 10px; color: var(--zht-muted); font-size: 12.5px; line-height: 1.55; }
.zht-inline-notice {
  display: flex; align-items: flex-start; gap: 7px; margin-top: 14px; max-width: 600px; padding: 9px 12px;
  border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f4b84b) 11%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f4b84b) 28%, transparent);
  color: var(--dsw-alias-label-primary, #eef3fb); font-size: 13px; line-height: 1.55; text-align: left;
}
.zht-inline-notice svg { flex: none; width: 16px; height: 16px; margin-top: 2px; color: var(--dsw-alias-state-warn-primary, #f4b84b); }

.zht-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  min-height: 44px; padding: 0 20px; box-sizing: border-box; border-radius: 12px;
  font: inherit; font-size: 15px; font-weight: 650; line-height: 1.2; white-space: nowrap; cursor: pointer;
  transition: background .15s ease, border-color .15s ease, filter .15s ease, opacity .15s ease;
}
.zht-btn svg { width: 18px; height: 18px; flex: none; }
.zht-btn:focus-visible, .zht-ghost:focus-visible, .zht-color:focus-visible, .zht-size:focus-visible, .zht-close:focus-visible {
  outline: 2px solid var(--zht-brand, #4f87ff); outline-offset: 2px;
}
.zht-btn.primary {
  border: 1px solid transparent;
  background: var(--dsw-alias-button-primary-fill, #0f1115);
  color: var(--dsw-alias-label-primary-foreground, #ffffff);
  box-shadow: 0 8px 22px rgba(0, 0, 0, .22);
}
.zht-btn.primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, #2b2f36); }
.zht-btn.secondary {
  border: 1px solid var(--zht-border-strong, rgba(160,175,200,.36));
  background: transparent; color: var(--zht-text, #eef3fb);
}
.zht-btn.secondary:hover:not(:disabled) { background: var(--zht-panel, #1a2230); }
.zht-btn.ghost { min-height: 44px; padding: 0 12px; border: 1px solid transparent; background: transparent; color: var(--zht-muted, #9ba9c0); font-size: 14px; font-weight: 500; }
.zht-btn.ghost:hover:not(:disabled) { background: var(--zht-panel, #1a2230); color: var(--zht-text, #eef3fb); }
.zht-btn:disabled { opacity: .48; cursor: default; box-shadow: none; }
.zht-btn.danger-soft { border-color: color-mix(in srgb, var(--zht-danger, #ff6b62) 34%, transparent); color: var(--zht-danger, #ff6b62); background: transparent; }

.zht-spinner {
  display: inline-block; width: 28px; height: 28px; box-sizing: border-box; flex: none;
  border: 2.5px solid color-mix(in srgb, var(--zht-brand, #4f87ff) 24%, transparent);
  border-top-color: var(--zht-brand, #4f87ff); border-radius: 50%; animation: zht-spin .82s linear infinite;
}
.zht-spinner.small { width: 15px; height: 15px; border-width: 2px; border-color: color-mix(in srgb, currentColor 30%, transparent); border-top-color: currentColor; }
@keyframes zht-spin { to { transform: rotate(360deg); } }

.zht-editor { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 11px; overflow-y: auto; padding-bottom: 2px; }
.zht-editor-top { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.zht-meta { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; min-width: 0; }
.zht-chip {
  display: inline-flex; align-items: center; gap: 6px; min-height: 31px; padding: 0 10px;
  border-radius: 8px; border: 1px solid var(--zht-border); background: var(--zht-panel);
  color: var(--zht-text); font-size: 12.5px; font-weight: 600; white-space: nowrap;
}
.zht-chip svg { width: 14px; height: 14px; color: var(--zht-brand); }
.zht-size-text { color: var(--zht-muted); font-size: 12.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.zht-top-actions { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.zht-top-actions .zht-btn { min-height: 44px; padding: 0 12px; font-size: 13px; border-radius: 9px; }
.zht-top-actions .zht-btn svg { width: 15px; height: 15px; }

.zht-stage {
  position: relative; flex: 1; min-height: 180px; box-sizing: border-box; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  border-radius: 16px; border: 1px solid var(--zht-border); background: #0a0f17;
}
.zht-canvas-wrap { position: relative; flex: none; overflow: hidden; border-radius: 10px; background: #fff; box-shadow: 0 14px 40px rgba(0,0,0,.36); touch-action: none; }
.zht-canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; user-select: none; -webkit-user-select: none; }
.zht-canvas.overlay { z-index: 1; cursor: crosshair; touch-action: none; }
.zht-canvas.overlay:focus-visible { outline: 3px solid var(--zht-brand, #4f87ff); outline-offset: -3px; }
.zht-stage-veil {
  position: absolute; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; gap: 10px;
  background: rgba(7,11,18,.72); color: #f4f8ff; font-size: 14px; border-radius: 16px;
}

.zht-tools { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 10px 14px; flex-wrap: wrap; }
.zht-tool-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.zht-tool-label { margin-right: 1px; color: var(--zht-muted); font-size: 12.5px; font-weight: 500; white-space: nowrap; }
.zht-colors { display: inline-flex; align-items: center; gap: 4px; }
.zht-color {
  width: 44px; height: 44px; padding: 6px; display: grid; place-items: center; box-sizing: border-box;
  border-radius: 50%; border: 2px solid transparent; background: transparent; cursor: pointer;
}
.zht-color span { display: block; width: 23px; height: 23px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.14), 0 1px 3px rgba(0,0,0,.2); }
.zht-color[aria-pressed="true"] { border-color: var(--zht-brand); background: color-mix(in srgb, var(--zht-brand) 14%, transparent); }
.zht-seg { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 10px; border: 1px solid var(--zht-border); background: var(--zht-panel); }
.zht-size {
  height: 36px; min-width: 44px; padding: 0 12px; border: 0; border-radius: 7px;
  background: transparent; color: var(--zht-muted); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer;
}
.zht-size[aria-pressed="true"] { background: var(--dsw-alias-button-primary-fill, #0f1115); color: var(--dsw-alias-label-primary-foreground, #ffffff); }
.zht-tool-actions { display: inline-flex; align-items: center; gap: 6px; }
.zht-ghost {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 12px;
  border-radius: 9px; border: 1px solid transparent; background: transparent; color: var(--zht-text);
  font: inherit; font-size: 13px; font-weight: 550; white-space: nowrap; cursor: pointer;
  transition: background .15s ease, border-color .15s ease, opacity .15s ease;
}
.zht-ghost:hover:not(:disabled) { background: var(--zht-panel); border-color: var(--zht-border); }
.zht-ghost:disabled { opacity: .38; cursor: default; }
.zht-ghost svg { width: 15px; height: 15px; }

.zht-question { flex: none; display: flex; flex-direction: column; gap: 6px; }
.zht-question label { font-size: 13px; line-height: 1.4; font-weight: 650; color: var(--zht-text); }
.zht-question textarea {
  width: 100%; min-height: 70px; max-height: 120px; padding: 10px 12px; box-sizing: border-box;
  border-radius: 12px; border: 1px solid var(--zht-border-strong);
  background: var(--dsw-alias-bg-base, #0d121a); color: var(--zht-text);
  font: inherit; font-size: 15px; line-height: 1.55; resize: none; outline: none;
}
.zht-question textarea::placeholder { color: var(--zht-muted); opacity: .82; }
.zht-question textarea:focus { border-color: var(--zht-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--zht-brand) 20%, transparent); }
.zht-question textarea:disabled { opacity: .7; }
.zht-sr-only {
  position: absolute !important; width: 1px !important; height: 1px !important; padding: 0 !important;
  margin: -1px !important; overflow: hidden !important; clip: rect(0 0 0 0) !important;
  white-space: nowrap !important; border: 0 !important;
}

.zht-footer {
  flex: none; display: flex; align-items: center; justify-content: space-between; gap: 14px;
  padding: 12px 24px 18px; box-sizing: border-box;
}
.zht-note { flex: 1; min-width: 0; display: flex; align-items: flex-start; gap: 6px; color: var(--zht-muted); font-size: 12.5px; line-height: 1.5; }
.zht-note svg { flex: none; width: 15px; height: 15px; margin-top: 2px; }
.zht-note.error { color: var(--zht-danger); }
.zht-note.error svg { color: var(--zht-danger); }
.zht-footer-actions { flex: none; display: flex; align-items: center; gap: 8px; }
.zht-send { min-width: 168px; min-height: 46px; padding: 0 22px; font-size: 15px; gap: 8px; }
.zht-send svg { width: 17px; height: 17px; }

.zht-toast {
  position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 2147483001;
  max-width: calc(100vw - 32px); box-sizing: border-box; display: flex; align-items: center; gap: 8px;
  padding: 11px 16px; border-radius: 12px; border: 1px solid var(--dsw-alias-border-l2, rgba(160,175,200,.36));
  background: var(--dsw-alias-bg-overlay, #1b2433); color: var(--dsw-alias-label-primary, #eef3fb);
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif;
  font-size: 14px; line-height: 1.45; box-shadow: 0 16px 44px rgba(0,0,0,.44); animation: zht-toast-in .18s ease-out;
}
.zht-toast svg { flex: none; width: 18px; height: 18px; color: var(--dsw-alias-state-success-primary, #42d39b); }
@keyframes zht-toast-in { from { opacity: 0; transform: translate(-50%, 6px); } to { opacity: 1; transform: translate(-50%, 0); } }

@media (max-width: 760px) {
  .zht-mask { padding: 8px; }
  .zht-dialog { border-radius: 16px; }
  .zht-head { padding: 14px 14px 10px; gap: 8px; }
  .zht-head h2 { font-size: 19px; }
  .zht-head p { font-size: 12.5px; }
  .zht-main { padding: 0 14px; }
  .zht-footer { padding: 10px 14px 12px; flex-wrap: wrap; gap: 8px; }
  .zht-note { flex-basis: 100%; }
  .zht-footer-actions { width: 100%; justify-content: flex-end; }
  .zht-empty { padding: 16px 14px 20px; }
  .zht-empty-title { font-size: 19px; }
  .zht-empty-desc { font-size: 13.5px; }
  .zht-tool-label { display: none; }
  .zht-send { min-width: 0; flex: 1; }
  .zht-question textarea { min-height: 60px; }
}
@media (max-height: 720px) {
  .zht-head { padding: 12px 24px 8px; }
  .zht-head h2 { font-size: 20px; }
  .zht-head p { display: none; }
  .zht-empty-art { width: 106px; height: 88px; }
  .zht-empty-title { font-size: 20px; }
  .zht-empty-desc { font-size: 13.5px; }
  .zht-empty-actions { margin-top: 12px; }
  .zht-empty-note { margin-top: 9px; }
  .zht-editor { gap: 8px; }
  .zht-question textarea { min-height: 52px; max-height: 80px; }
  .zht-footer { padding-top: 8px; padding-bottom: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .zht-dialog, .zht-toast { animation: none; }
  .zht-spinner { animation-duration: 1.6s; }
}
`

    const COLORS = {
      red: { css: '#ff5147', alpha: 1 },
      blue: { css: '#2e8cff', alpha: 1 },
      yellow: { css: '#ffd60a', alpha: 0.68 },
    }
    const SIZES = { thin: 0.62, medium: 1, thick: 1.62 }
    const COLOR_KEYS = ['red', 'blue', 'yellow']
    const SIZE_KEYS = ['thin', 'medium', 'thick']

    function abortError() {
      try { return new DOMException('Aborted', 'AbortError') } catch { const error = new Error('Aborted'); error.name = 'AbortError'; return error }
    }

    function bridgeError(message) {
      const error = new Error(message || 'BRIDGE_UNAVAILABLE')
      error.code = 'BRIDGE_UNAVAILABLE'
      return error
    }

    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms))
    }

    function safeRevoke(url) {
      try { URL.revokeObjectURL(url) } catch { /* ignore */ }
    }

    function loadImageElement(blob) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(blob)
        const image = new Image()
        image.decoding = 'async'
        image.onload = () => { safeRevoke(url); resolve(image) }
        image.onerror = () => { safeRevoke(url); reject(new Error('IMAGE_DECODE_FAILED')) }
        image.src = url
      })
    }

    function canvasToBlob(canvas, type, quality) {
      return new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('IMAGE_ENCODE_FAILED')), type, quality)
      })
    }

    async function prepareCameraBlob(blob) {
      if (!(blob instanceof Blob) || blob.size === 0) throw new Error('EMPTY_IMAGE')
      const image = await loadImageElement(blob)
      const width = image.naturalWidth || image.width
      const height = image.naturalHeight || image.height
      if (!width || !height) throw new Error('EMPTY_IMAGE')
      return { blob, image, width, height, source: 'camera' }
    }

    async function prepareFile(file) {
      if (!(file instanceof Blob)) throw new Error('NOT_IMAGE')
      const mime = typeof file.type === 'string' ? file.type : ''
      const likelyImage = mime.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name || '')
      if (!likelyImage) throw new Error('NOT_IMAGE')
      const image = await loadImageElement(file)
      const sourceWidth = image.naturalWidth || image.width
      const sourceHeight = image.naturalHeight || image.height
      if (!sourceWidth || !sourceHeight) throw new Error('IMAGE_DECODE_FAILED')
      const scale = Math.min(1, MAX_EDGE / Math.max(sourceWidth, sourceHeight))
      const width = Math.max(1, Math.round(sourceWidth * scale))
      const height = Math.max(1, Math.round(sourceHeight * scale))
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d', { alpha: false })
      if (!context) throw new Error('CANVAS_UNAVAILABLE')
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, width, height)
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.drawImage(image, 0, 0, width, height)
      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.93)
      const finalImage = await loadImageElement(blob)
      return { blob, image: finalImage, width, height, source: 'file' }
    }

    async function pingPort(port) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 750)
      try {
        const response = await fetch('http://127.0.0.1:' + port + '/api/hello', {
          cache: 'no-store', signal: controller.signal,
        })
        if (!response.ok) return ''
        const value = await response.json()
        return value && value.app === APP_ID ? 'http://127.0.0.1:' + port : ''
      } catch {
        return ''
      } finally {
        clearTimeout(timer)
      }
    }

    let cachedBase = ''

    async function discoverBridge() {
      if (cachedBase) return cachedBase
      const found = (await Promise.all(BRIDGE_PORTS.map(pingPort))).find(Boolean)
      if (!found) return ''
      cachedBase = found
      return found
    }

    async function launchCapture(sessionId, signal) {
      if (signal.aborted) throw abortError()
      let base = cachedBase || await discoverBridge()
      let response
      for (let attempt = 0; attempt < 2; attempt += 1) {
        if (!base) throw bridgeError()
        if (signal.aborted) throw abortError()
        try {
          response = await fetch(base + '/api/launch', {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: JSON.stringify({ sessionId: sessionId || '' }),
            cache: 'no-store',
            signal,
          })
          break
        } catch (error) {
          if (signal.aborted) throw error
          if (attempt === 0) {
            cachedBase = ''
            base = await discoverBridge()
            continue
          }
          throw bridgeError()
        }
      }
      if (!response || !response.ok) throw new Error('CAPTURE_LAUNCH_FAILED')
      let value
      try { value = await response.json() } catch { throw new Error('CAPTURE_LAUNCH_FAILED') }
      if (!value || typeof value.id !== 'string' || typeof value.key !== 'string') throw new Error('CAPTURE_LAUNCH_FAILED')
      return {
        id: value.id,
        key: value.key,
        baseUrl: typeof value.baseUrl === 'string' && value.baseUrl ? value.baseUrl : base,
        launched: value.launched !== false,
      }
    }

    function Svg({ size = 18, children, ...rest }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        'aria-hidden': true, focusable: 'false', ...rest,
      }, children)
    }
    function CameraIcon({ size = 18 }) {
      return h(Svg, { size }, h('path', {
        d: 'M4.4 7.8h3.3l1.4-2.2h5.8l1.4 2.2h3.3a2.2 2.2 0 0 1 2.2 2.2v7.6a2.2 2.2 0 0 1-2.2 2.2H4.4a2.2 2.2 0 0 1-2.2-2.2V10a2.2 2.2 0 0 1 2.2-2.2Z',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round',
      }), h('circle', { cx: 12, cy: 13.7, r: 3.5, stroke: 'currentColor', strokeWidth: 1.7 }))
    }
    function ImageIcon({ size = 18 }) {
      return h(Svg, { size }, h('rect', { x: 3, y: 3, width: 18, height: 18, rx: 3.2, stroke: 'currentColor', strokeWidth: 1.7 }), h('circle', { cx: 8.6, cy: 8.8, r: 1.6, fill: 'currentColor' }), h('path', { d: 'm4.4 17.2 4.9-4.7 3.1 2.9 2.1-1.9 5 4.5', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }
    function CloseIcon({ size = 20 }) {
      return h(Svg, { size }, h('path', { d: 'm6 6 12 12M18 6 6 18', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' }))
    }
    function RetryIcon({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'M20 11.2a8.2 8.2 0 1 0-2.1 6.2', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }), h('path', { d: 'M20 4.6v6.7h-6.7', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }
    function UndoIcon({ size = 16 }) {
      return h(Svg, { size }, h('path', { d: 'm9 6-4.5 4.5L9 15', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }), h('path', { d: 'M4.8 10.5h8.7a5.2 5.2 0 0 1 0 10.4H9', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }))
    }
    function SendIcon({ size = 17 }) {
      return h(Svg, { size }, h('path', { d: 'M20.2 3.8 3.7 10.4l6.2 2.6 3 6.4 7.3-15.6Z', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round' }), h('path', { d: 'm9.9 13 4.7-4.7', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }))
    }
    function CheckIcon({ size = 18 }) {
      return h(Svg, { size }, h('path', { d: 'm5.2 12.3 4.3 4.3 9.3-9.2', stroke: 'currentColor', strokeWidth: 2.3, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }
    function ShieldIcon({ size = 15 }) {
      return h(Svg, { size }, h('path', { d: 'M12 3 5 5.9v5.6c0 4 2.8 7.1 7 8.7 4.2-1.6 7-4.7 7-8.7V5.9L12 3Z', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round' }), h('path', { d: 'm8.9 11.8 2.2 2.2 4-4.2', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }
    function AlertIcon({ size = 16 }) {
      return h(Svg, { size }, h('circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', strokeWidth: 1.8 }), h('path', { d: 'M12 7.2v5.5', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' }), h('circle', { cx: 12, cy: 16.4, r: 1.05, fill: 'currentColor' }))
    }

    function EmptyArt() {
      return h('svg', { className: 'zht-empty-art', viewBox: '0 0 148 124', 'aria-hidden': true, focusable: 'false' },
        h('defs', null,
          h('radialGradient', { id: 'zhtEmptyGlow', cx: '50%', cy: '46%', r: '55%' },
            h('stop', { offset: '0%', stopColor: '#5b93ff', stopOpacity: '.24' }),
            h('stop', { offset: '100%', stopColor: '#5b93ff', stopOpacity: '0' }))),
        h('circle', { cx: 74, cy: 62, r: 58, fill: 'url(#zhtEmptyGlow)' }),
        h('g', { transform: 'rotate(-4 72 62)' },
          h('rect', { x: 36, y: 22, width: 70, height: 76, rx: 11, fill: '#F7FAFF', stroke: '#B8CDF2', strokeWidth: 1.4 }),
          h('rect', { x: 46, y: 36, width: 30, height: 4, rx: 2, fill: '#D3E0F4' }),
          h('rect', { x: 46, y: 47, width: 42, height: 4, rx: 2, fill: '#D3E0F4' }),
          h('rect', { x: 46, y: 58, width: 24, height: 4, rx: 2, fill: '#D3E0F4' }),
          h('path', { d: 'M88 66c9-8 21 1 14 11-6 9-20 8-24-1-3-8 4-15 12-12', stroke: '#ff584e', strokeWidth: 3.4, strokeLinecap: 'round', fill: 'none' }),
          h('rect', { x: 46, y: 80, width: 32, height: 4, rx: 2, fill: '#D3E0F4' })),
        h('g', { transform: 'translate(90 70)' },
          h('circle', { cx: 22, cy: 22, r: 22, fill: '#4b84f6', stroke: '#EEF5FF', strokeWidth: 3.5 }),
          h('circle', { cx: 22, cy: 22, r: 11.5, fill: '#DDEBFF' }),
          h('circle', { cx: 22, cy: 22, r: 5.4, fill: '#1e52c8' }),
          h('circle', { cx: 26.5, cy: 17.5, r: 1.8, fill: '#ffffff', fillOpacity: '.9' })),
        h('path', { d: 'M27 39c1 5 4 7 8 7M23 46l4 4-1 6', stroke: '#ffb65a', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }))
    }

    async function blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(reader.error || new Error('READ_FAILED'))
        reader.readAsDataURL(blob)
      })
    }

    function useTranslator(ctx) {
      const [, setRev] = useState(0)
      useEffect(() => {
        if (!ctx.locale || typeof ctx.locale.subscribe !== 'function') return undefined
        return ctx.locale.subscribe(() => setRev(value => value + 1))
      }, [ctx.locale])
      return useMemo(() => ctx.locale.bind(NS), [ctx.locale])
    }

    function Launcher(props) {
      const { ctx, sessionId, useDocumentPortal } = props
      const t = useTranslator(ctx)
      const [open, setOpen] = useState(false)
      const [toast, setToast] = useState('')
      const Portal = typeof useDocumentPortal === 'function' ? useDocumentPortal() : Fragment
      const toastTimer = useRef(0)

      useEffect(() => {
        if (!toast) return undefined
        clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => setToast(''), 3800)
        return () => clearTimeout(toastTimer.current)
      }, [toast])

      const close = useCallback(() => setOpen(false), [])
      const sent = useCallback(() => {
        setOpen(false)
        setToast(t('sentToast'))
      }, [t])

      const openDialog = () => {
        setToast('')
        setOpen(true)
      }

      return h(Fragment, null,
        h('style', null, CSS),
        h('button', {
          type: 'button', className: 'zht-launch', title: t('launch'),
          'aria-label': t('launch'), 'aria-haspopup': 'dialog', 'aria-expanded': open ? 'true' : 'false',
          onClick: openDialog,
        }, h(CameraIcon, { size: 16 }), h('span', { className: 'zht-launch-label' }, t('launch'))),
        (open || toast)
          ? h(Portal, null,
            open ? h(QuestionDialog, {
              ctx, sessionId, t, onClose: close, onSent: sent,
            }) : null,
            toast ? h('div', { className: 'zht-toast', role: 'status', 'aria-live': 'polite' }, h(CheckIcon, { size: 18 }), h('span', null, toast)) : null)
          : null)
    }

    function QuestionDialog({ ctx, sessionId, t, onClose, onSent }) {
      const [mode, setMode] = useState('idle')
      const [image, setImage] = useState(null)
      const [errorText, setErrorText] = useState('')
      const [noticeText, setNoticeText] = useState('')
      const [sendError, setSendError] = useState('')
      const [loadingFile, setLoadingFile] = useState(false)
      const [sending, setSending] = useState(false)
      const [question, setQuestion] = useState('')
      const [color, setColor] = useState('red')
      const [size, setSize] = useState('medium')
      const [retakeConfirm, setRetakeConfirm] = useState(false)
      const [, setStrokeRev] = useState(0)
      const [wrapSize, setWrapSize] = useState({ width: 0, height: 0 })

      const dialogRef = useRef(null)
      const stageRef = useRef(null)
      const baseRef = useRef(null)
      const overlayRef = useRef(null)
      const strokesRef = useRef([])
      const drawingRef = useRef(null)
      const abortRef = useRef(null)
      const loadTokenRef = useRef(0)
      const sendingRef = useRef(false)
      const fileInputRef = useRef(null)
      const retakeTimerRef = useRef(0)
      const snapshotRef = useRef(null)
      const titleId = useRef('zht-dialog-title-' + Math.random().toString(36).slice(2, 9)).current
      const descId = useRef('zht-dialog-desc-' + Math.random().toString(36).slice(2, 9)).current

      useEffect(() => { sendingRef.current = sending }, [sending])

      const abortWaiting = useCallback(() => {
        if (abortRef.current) {
          try { abortRef.current.abort() } catch { /* ignore */ }
          abortRef.current = null
        }
      }, [])

      useEffect(() => () => {
        abortWaiting()
        loadTokenRef.current += 1
        clearTimeout(retakeTimerRef.current)
      }, [abortWaiting])

      useEffect(() => {
        const previous = document.activeElement
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const focusTimer = setTimeout(() => {
          if (dialogRef.current) dialogRef.current.focus({ preventScroll: true })
        }, 30)
        return () => {
          clearTimeout(focusTimer)
          document.body.style.overflow = previousOverflow
          if (previous && typeof previous.focus === 'function') {
            try { previous.focus({ preventScroll: true }) } catch { /* ignore */ }
          }
        }
      }, [])

      useEffect(() => {
        const handleKey = (event) => {
          if (event.key === 'Escape') {
            if (sendingRef.current) return
            event.preventDefault()
            event.stopPropagation()
            requestClose()
            return
          }
          if (event.key !== 'Tab') return
          const root = dialogRef.current
          if (!root) return
          const focusable = Array.from(root.querySelectorAll(
            'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )).filter(element => element.offsetParent !== null || element === document.activeElement)
          if (focusable.length === 0) {
            event.preventDefault()
            root.focus({ preventScroll: true })
            return
          }
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          if (event.shiftKey) {
            if (active === first || active === root || !root.contains(active)) {
              event.preventDefault()
              last.focus({ preventScroll: true })
            }
          } else if (active === last || !root.contains(active)) {
            event.preventDefault()
            first.focus({ preventScroll: true })
          }
        }
        window.addEventListener('keydown', handleKey, true)
        return () => window.removeEventListener('keydown', handleKey, true)
      }, [onClose, image, question])

      // Size the paper to fit its stage without letterboxing within the paper.
      useEffect(() => {
        if (!image) {
          setWrapSize({ width: 0, height: 0 })
          return undefined
        }
        const stage = stageRef.current
        if (!stage) return undefined
        const fit = () => {
          const rect = stage.getBoundingClientRect()
          const availableWidth = Math.max(1, rect.width - 20)
          const availableHeight = Math.max(1, rect.height - 20)
          if (rect.width < 2 || rect.height < 2) return
          const scale = Math.min(availableWidth / image.width, availableHeight / image.height)
          const width = Math.max(1, Math.round(image.width * scale))
          const height = Math.max(1, Math.round(image.height * scale))
          setWrapSize(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
        }
        fit()
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(fit)
          observer.observe(stage)
          return () => observer.disconnect()
        }
        window.addEventListener('resize', fit)
        return () => window.removeEventListener('resize', fit)
      }, [image])

      // Draw the captured image onto the base canvas once per image.
      useEffect(() => {
        if (!image) return
        const base = baseRef.current
        const overlay = overlayRef.current
        if (!base || !overlay) return
        base.width = image.width
        base.height = image.height
        overlay.width = image.width
        overlay.height = image.height
        const context = base.getContext('2d', { alpha: false })
        if (!context) return
        context.imageSmoothingEnabled = true
        context.imageSmoothingQuality = 'high'
        context.drawImage(image.image, 0, 0, image.width, image.height)
        drawStrokes()
      }, [image])

      function drawStrokes() {
        const canvas = overlayRef.current
        if (!canvas) return
        const context = canvas.getContext('2d')
        if (!context) return
        context.clearRect(0, 0, canvas.width, canvas.height)
        for (const stroke of strokesRef.current) {
          const colorDef = COLORS[stroke.color] || COLORS.red
          context.save()
          context.globalAlpha = colorDef.alpha
          context.strokeStyle = colorDef.css
          context.fillStyle = colorDef.css
          context.lineWidth = stroke.width
          context.lineCap = 'round'
          context.lineJoin = 'round'
          const points = stroke.points
          if (points.length === 1) {
            context.beginPath()
            context.arc(points[0].x, points[0].y, Math.max(1.5, stroke.width / 2), 0, Math.PI * 2)
            context.fill()
          } else {
            context.beginPath()
            context.moveTo(points[0].x, points[0].y)
            for (let index = 1; index < points.length - 1; index += 1) {
              const current = points[index]
              const next = points[index + 1]
              context.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2)
            }
            const last = points[points.length - 1]
            context.lineTo(last.x, last.y)
            context.stroke()
          }
          context.restore()
        }
      }

      function applyPrepared(prepared) {
        snapshotRef.current = null
        strokesRef.current = []
        drawingRef.current = null
        setStrokeRev(value => value + 1)
        clearTimeout(retakeTimerRef.current)
        setRetakeConfirm(false)
        setColor('red')
        setSize('medium')
        setImage(prepared)
        setMode('idle')
        setErrorText('')
        setNoticeText('')
        setSendError('')
        setWrapSize({ width: 0, height: 0 })
      }

      function cloneStrokes(strokes) {
        return strokes.map(stroke => ({
          ...stroke,
          points: stroke.points.map(point => ({ x: point.x, y: point.y })),
        }))
      }

      function restorePreviousNotice(message) {
        const previous = snapshotRef.current
        if (!previous) return false
        snapshotRef.current = null
        strokesRef.current = previous.strokes
        drawingRef.current = null
        setImage(previous.image)
        setStrokeRev(value => value + 1)
        setMode('idle')
        setErrorText('')
        setNoticeText(message)
        return true
      }

      function pointFromEvent(event) {
        const canvas = overlayRef.current
        if (!canvas || !image) return { x: 0, y: 0 }
        const rect = canvas.getBoundingClientRect()
        const width = Math.max(1, rect.width)
        const height = Math.max(1, rect.height)
        return {
          x: Math.max(0, Math.min(image.width, ((event.clientX - rect.left) / width) * image.width)),
          y: Math.max(0, Math.min(image.height, ((event.clientY - rect.top) / height) * image.height)),
        }
      }

      function handlePointerDown(event) {
        if (sending || !image || !overlayRef.current) return
        if (event.pointerType === 'mouse' && event.button !== 0) return
        event.preventDefault()
        const canvas = overlayRef.current
        try { canvas.setPointerCapture(event.pointerId) } catch { /* ignore */ }
        const colorDef = COLORS[color] || COLORS.red
        const baseWidth = Math.max(4, Math.min(image.width, image.height) * 0.008)
        const width = Math.round(baseWidth * (SIZES[size] || 1) * (color === 'yellow' ? 1.85 : 1))
        const point = pointFromEvent(event)
        const stroke = { color, alpha: colorDef.alpha, width, points: [point] }
        strokesRef.current.push(stroke)
        drawingRef.current = { pointerId: event.pointerId, stroke }
        setSendError('')
        drawStrokes()
      }

      function handlePointerMove(event) {
        const drawing = drawingRef.current
        if (!drawing || drawing.pointerId !== event.pointerId || !image) return
        if (event.cancelable) event.preventDefault()
        const native = event.nativeEvent
        let samples = [event]
        try {
          if (native && typeof native.getCoalescedEvents === 'function') {
            const coalesced = native.getCoalescedEvents()
            if (coalesced && coalesced.length > 0) samples = coalesced
          }
        } catch { samples = [event] }
        let added = false
        for (const sample of samples) {
          const x = sample.clientX
          const y = sample.clientY
          if (typeof x !== 'number' || typeof y !== 'number') continue
          const point = pointFromEvent(sample)
          const points = drawing.stroke.points
          const previous = points[points.length - 1]
          if (previous && Math.hypot(previous.x - point.x, previous.y - point.y) < 0.35) continue
          points.push(point)
          added = true
        }
        if (added) drawStrokes()
      }

      function finishStroke(event) {
        const drawing = drawingRef.current
        if (!drawing || (event && drawing.pointerId !== event.pointerId)) return
        drawingRef.current = null
        if (event) {
          try { overlayRef.current?.releasePointerCapture(event.pointerId) } catch { /* ignore */ }
        }
        setStrokeRev(value => value + 1)
      }

      function undoStroke() {
        if (sending || strokesRef.current.length === 0) return
        strokesRef.current.pop()
        drawStrokes()
        setStrokeRev(value => value + 1)
        setSendError('')
      }

      function clearStrokes() {
        if (sending || strokesRef.current.length === 0) return
        strokesRef.current = []
        drawingRef.current = null
        drawStrokes()
        setStrokeRev(value => value + 1)
        setSendError('')
      }

      function openFilePicker() {
        if (sending) return
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
          fileInputRef.current.click()
        }
      }

      async function handleFile(file) {
        if (!file) return
        const token = loadTokenRef.current + 1
        loadTokenRef.current = token
        abortWaiting()
        if (snapshotRef.current) {
          const previous = snapshotRef.current
          snapshotRef.current = null
          strokesRef.current = previous.strokes
          drawingRef.current = null
          setImage(previous.image)
          setStrokeRev(value => value + 1)
          setMode('idle')
        }
        setErrorText('')
        setSendError('')
        setNoticeText('')
        setLoadingFile(true)
        try {
          const prepared = await prepareFile(file)
          if (loadTokenRef.current !== token) return
          if (strokesRef.current.length > 0 && typeof window.confirm === 'function' && !window.confirm(t('discardReplace'))) return
          applyPrepared(prepared)
        } catch (error) {
          if (loadTokenRef.current !== token) return
          const message = error && error.message === 'NOT_IMAGE' ? t('notImage') : t('imageLoadFailed')
          if (image) setSendError(message)
          else {
            setMode('idle')
            setNoticeText(message)
          }
          console.warn('[zhantai-question] file image failed:', error)
        } finally {
          if (loadTokenRef.current === token) setLoadingFile(false)
        }
      }

      async function waitForCapture(info, signal) {
        const started = Date.now()
        let failures = 0
        while (!signal.aborted && Date.now() - started < MAX_POLL_MS) {
          await sleep(POLL_MS)
          if (signal.aborted) return
          let response
          try {
            response = await fetch(info.baseUrl + '/api/session/' + encodeURIComponent(info.id) + '?k=' + encodeURIComponent(info.key), {
              cache: 'no-store', signal,
            })
          } catch (error) {
            if (signal.aborted) return
            failures += 1
            if (failures >= 4) {
              if (!restorePreviousNotice(t('bridgeUnavailable'))) {
                setMode('error')
                setErrorText(t('bridgeUnavailable'))
              }
              return
            }
            continue
          }
          failures = 0
          if (response.status === 404) {
            if (!restorePreviousNotice(t('waitExpiredKept'))) {
              setMode('idle')
              setNoticeText(t('waitExpired'))
            }
            return
          }
          if (!response.ok) continue
          let value
          try { value = await response.json() } catch { continue }
          if (!value || typeof value.status !== 'string') continue
          if (value.status === 'closed') {
            if (!restorePreviousNotice(t('waitingClosedKept'))) {
              setMode('idle')
              setNoticeText(t('waitingClosed') + ' ' + t('waitingClosedDesc'))
            }
            return
          }
          if (value.status !== 'captured') continue
          let prepared
          try {
            const imageResponse = await fetch(info.baseUrl + '/api/image/' + encodeURIComponent(info.id) + '?k=' + encodeURIComponent(info.key), {
              cache: 'no-store', signal,
            })
            if (!imageResponse.ok) throw new Error('CAPTURE_IMAGE_FETCH_FAILED')
            const blob = await imageResponse.blob()
            prepared = await prepareCameraBlob(blob)
          } catch (error) {
            if (signal.aborted) return
            if (!restorePreviousNotice(t('imageFailedKept'))) {
              setMode('error')
              setErrorText(t('imageLoadFailed'))
            }
            return
          }
          if (signal.aborted) return
          applyPrepared(prepared)
          return
        }
        if (!signal.aborted) {
          if (!restorePreviousNotice(t('waitExpiredKept'))) {
            setMode('idle')
            setNoticeText(t('waitExpired'))
          }
        }
      }

      async function openCamera() {
        if (sendingRef.current) return
        clearTimeout(retakeTimerRef.current)
        setRetakeConfirm(false)
        abortWaiting()
        loadTokenRef.current += 1
        setLoadingFile(false)
        const controller = new AbortController()
        abortRef.current = controller
        setErrorText('')
        setNoticeText('')
        setSendError('')
        setMode('launching')
        if (image) snapshotRef.current = { image, strokes: cloneStrokes(strokesRef.current) }
        setImage(null)
        strokesRef.current = []
        drawingRef.current = null
        setStrokeRev(value => value + 1)
        try {
          const info = await launchCapture(sessionId, controller.signal)
          if (controller.signal.aborted) return
          if (!info.launched) {
            if (!restorePreviousNotice(t('cameraFailedKept'))) {
              setMode('error')
              setErrorText(t('cameraFailedDesc'))
            }
            return
          }
          setMode('waiting')
          await waitForCapture(info, controller.signal)
        } catch (error) {
          if (controller.signal.aborted) return
          console.warn('[zhantai-question] camera launch failed:', error)
          if (!restorePreviousNotice(t('cameraFailedKept'))) {
            setMode('error')
            setErrorText(error && error.code === 'BRIDGE_UNAVAILABLE' ? t('bridgeUnavailable') : t('cameraFailedDesc'))
          }
        }
      }

      function cancelWaiting() {
        abortWaiting()
        loadTokenRef.current += 1
        if (!restorePreviousNotice(t('waitingCancelledKept'))) {
          setMode('idle')
          setNoticeText('')
        }
      }

      function requestRetake() {
        if (sendingRef.current) return
        if (image && strokesRef.current.length > 0 && !retakeConfirm) {
          setRetakeConfirm(true)
          clearTimeout(retakeTimerRef.current)
          retakeTimerRef.current = setTimeout(() => setRetakeConfirm(false), 4500)
          return
        }
        clearTimeout(retakeTimerRef.current)
        setRetakeConfirm(false)
        void openCamera()
      }

      async function exportAnnotatedBlob() {
        const base = baseRef.current
        const overlay = overlayRef.current
        if (!base || !overlay || !image) throw new Error('NO_IMAGE')
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        const context = canvas.getContext('2d', { alpha: false })
        if (!context) throw new Error('CANVAS_UNAVAILABLE')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, image.width, image.height)
        context.drawImage(base, 0, 0)
        context.drawImage(overlay, 0, 0)
        return canvasToBlob(canvas, 'image/jpeg', 0.94)
      }

      async function sendToAi() {
        if (sending || !image) return
        setSending(true)
        setSendError('')
        let drafts = null
        let conversation = null
        try {
          const blob = await exportAnnotatedBlob()
          conversation = ctx.get('conversation')
          const sessions = ctx.get('sessions')
          if (!conversation || !sessions || !sessionId) throw new Error(t('sessionUnavailable'))
          const binding = sessions.binding(sessionId)
          if (!binding) throw new Error(t('sessionUnavailable'))
          const asked = question.trim()
          const promptText = asked
            ? '下面是我用展台拍摄的题目，图上彩色圈画是我的标注。请先识别题目，再回答我的问题：\n\n' + asked
            : '下面是我用展台拍摄的题目，图上彩色圈画是我的标注。请先识别题目，并结合标注给出清晰的讲解。'
          const file = new File([blob], 'zhantai-question-' + Date.now() + '.jpg', { type: 'image/jpeg' })
          drafts = conversation.createDrafts(sessionId, [file], false)
          const ids = drafts.map(draft => draft.id)
          const outcome = await conversation.sendSession(binding.session, promptText, ids, 'queue')
          if (outcome && outcome.kind === 'error') throw new Error('Host rejected the message')
          drafts = null
          onSent()
        } catch (error) {
          if (drafts && conversation && typeof conversation.releaseDraftAttachments === 'function') {
            try { conversation.releaseDraftAttachments(drafts) } catch { /* ignore */ }
          }
          console.error('[zhantai-question] send failed:', error)
          const raw = error && error.message ? String(error.message) : String(error)
          const technical = raw === 'Host rejected the message' || raw === 'NO_IMAGE' || raw === 'CANVAS_UNAVAILABLE'
            || /Failed to fetch|NetworkError|TypeError/i.test(raw)
          const message = technical ? t('sendFailedGeneric') : raw
          setSendError(t('sendFailed', { message }))
        } finally {
          setSending(false)
        }
      }

      const handleFileChange = (event) => {
        const file = event.target.files && event.target.files[0]
        if (file) void handleFile(file)
      }

      function requestClose() {
        if (sendingRef.current) return
        const snapshot = snapshotRef.current
        const dirty = Boolean((image || snapshot) && (strokesRef.current.length > 0 || (snapshot && snapshot.strokes.length > 0) || question.trim().length > 0))
        if (dirty && typeof window.confirm === 'function' && !window.confirm(t('discardClose'))) return
        onClose()
      }

      const handleBackdrop = (event) => {
        if (event.target === event.currentTarget) requestClose()
      }

      const hasStrokes = strokesRef.current.length > 0
      const hasImage = image !== null

      let content
      if (!hasImage) {
        let art = h(EmptyArt)
        let title = t('initialTitle')
        let desc = t('initialDesc')
        let actions = null
        if (loadingFile) {
          art = h('div', { className: 'zht-spinner', 'aria-hidden': true })
          title = t('loadingImage')
          desc = t('privacyNote')
          actions = h('button', { type: 'button', className: 'zht-btn secondary', onClick: requestClose }, t('cancel'))
        } else if (mode === 'launching') {
          art = h('div', { className: 'zht-spinner', 'aria-hidden': true })
          title = t('preparing')
          desc = t('privacyNote')
          actions = h(Fragment, null,
            h('button', { type: 'button', className: 'zht-btn secondary', onClick: openFilePicker }, h(ImageIcon, { size: 17 }), t('chooseImage')),
            h('button', { type: 'button', className: 'zht-btn ghost', onClick: cancelWaiting }, t('cancel')))
        } else if (mode === 'waiting') {
          art = h('div', { className: 'zht-spinner', 'aria-hidden': true })
          title = t('waitingTitle')
          desc = t('waitingDesc')
          actions = h(Fragment, null,
            h('button', { type: 'button', className: 'zht-btn primary', onClick: () => void openCamera() }, h(RetryIcon, { size: 17 }), t('reopenCamera')),
            h('button', { type: 'button', className: 'zht-btn secondary', onClick: openFilePicker }, h(ImageIcon, { size: 17 }), t('chooseImage')),
            h('button', { type: 'button', className: 'zht-btn ghost', onClick: cancelWaiting }, t('cancel')))
        } else if (mode === 'error') {
          art = h('div', { className: 'zht-empty-art', style: { display: 'grid', placeItems: 'center' } },
            h('div', { style: { width: 76, height: 76, borderRadius: 24, display: 'grid', placeItems: 'center', background: 'color-mix(in srgb, var(--dsw-alias-state-error-primary, #ff6b62) 12%, transparent)', color: 'var(--dsw-alias-state-error-primary, #ff6b62)' } }, h(AlertIcon, { size: 38 })))
          title = t('cameraFailed')
          desc = errorText || t('cameraFailedDesc')
          actions = h(Fragment, null,
            h('button', { type: 'button', className: 'zht-btn primary', onClick: () => void openCamera() }, h(RetryIcon, { size: 17 }), t('reopenCamera')),
            h('button', { type: 'button', className: 'zht-btn secondary', onClick: openFilePicker }, h(ImageIcon, { size: 17 }), t('chooseImage')),
            h('button', { type: 'button', className: 'zht-btn ghost', onClick: cancelWaiting }, t('cancel')))
        } else {
          actions = h(Fragment, null,
            h('button', { type: 'button', className: 'zht-btn primary', onClick: () => void openCamera() }, h(CameraIcon, { size: 18 }), t('openCamera')),
            h('button', { type: 'button', className: 'zht-btn secondary', onClick: openFilePicker }, h(ImageIcon, { size: 17 }), t('chooseImage')))
        }
        content = h('div', { className: 'zht-empty' },
          art,
          h('h3', { className: 'zht-empty-title' }, title),
          h('p', { className: 'zht-empty-desc' }, desc),
          mode === 'waiting' ? h('p', { className: 'zht-wait-hint' }, t('waitingHint')) : null,
          actions ? h('div', { className: 'zht-empty-actions' }, actions) : null,
          noticeText ? h('div', { className: 'zht-inline-notice', role: 'status' }, h(AlertIcon, { size: 16 }), h('span', null, noticeText)) : null,
          (mode === 'idle' && !noticeText)
            ? h('div', { className: 'zht-empty-note' }, h(ShieldIcon, { size: 15 }), h('span', null, t('privacyNote')))
            : null)
      } else {
        const chipLabel = image.source === 'camera' ? t('imageCamera') : t('imageFile')
        const sizeLabel = t('imageSize', { size: image.width + ' × ' + image.height })
        content = h('div', { className: 'zht-editor' },
          h('div', { className: 'zht-editor-top' },
            h('div', { className: 'zht-meta' },
              h('span', { className: 'zht-chip' }, image.source === 'camera' ? h(CameraIcon, { size: 14 }) : h(ImageIcon, { size: 14 }), chipLabel),
              h('span', { className: 'zht-size-text' }, sizeLabel)),
            h('div', { className: 'zht-top-actions' },
              h('button', { type: 'button', className: 'zht-btn secondary', disabled: sending, onClick: requestRetake }, h(RetryIcon, { size: 15 }), retakeConfirm ? t('retakeConfirm') : t('retake')),
              h('button', { type: 'button', className: 'zht-btn secondary', disabled: sending, onClick: openFilePicker }, h(ImageIcon, { size: 15 }), t('replaceImage')))),
          h('div', { className: 'zht-stage', ref: stageRef },
            h('div', {
              className: 'zht-canvas-wrap', style: { width: wrapSize.width || undefined, height: wrapSize.height || undefined },
            },
              h('canvas', { className: 'zht-canvas', ref: baseRef, 'aria-hidden': true }),
              h('canvas', {
                className: 'zht-canvas overlay', ref: overlayRef,
                role: 'img', tabIndex: 0,
                'aria-label': t('drawHint') + ' ' + t('canvasKeyboardNote'), title: t('drawHint'),
                style: { pointerEvents: sending ? 'none' : 'auto' },
                onPointerDown: handlePointerDown, onPointerMove: handlePointerMove,
                onPointerUp: finishStroke, onPointerCancel: finishStroke, onLostPointerCapture: finishStroke,
              })),
            loadingFile ? h('div', { className: 'zht-stage-veil', role: 'status' }, h('span', { className: 'zht-spinner', 'aria-hidden': true }), t('loadingImage')) : null),
          h('div', { className: 'zht-tools' },
            h('div', { className: 'zht-tool-group' },
              h('span', { className: 'zht-tool-label' }, t('toolLabel')),
              h('div', { className: 'zht-colors', role: 'group', 'aria-label': t('toolLabel') },
                COLOR_KEYS.map(key => h('button', {
                  key, type: 'button', className: 'zht-color', disabled: sending,
                  'aria-label': t(key === 'red' ? 'colorRed' : key === 'blue' ? 'colorBlue' : 'colorYellow'),
                  'aria-pressed': color === key ? 'true' : 'false', title: t(key === 'red' ? 'colorRed' : key === 'blue' ? 'colorBlue' : 'colorYellow'),
                  onClick: () => { setColor(key); setSendError('') },
                }, h('span', { style: { background: COLORS[key].css } })))),
              h('div', { className: 'zht-seg', role: 'group', 'aria-label': t('toolLabel') },
                SIZE_KEYS.map(key => h('button', {
                  key, type: 'button', className: 'zht-size', disabled: sending,
                  'aria-label': t(key === 'thin' ? 'sizeThin' : key === 'medium' ? 'sizeMedium' : 'sizeThick'),
                  'aria-pressed': size === key ? 'true' : 'false',
                  onClick: () => { setSize(key); setSendError('') },
                }, t(key === 'thin' ? 'sizeThin' : key === 'medium' ? 'sizeMedium' : 'sizeThick'))))),
            h('div', { className: 'zht-tool-actions' },
              h('button', { type: 'button', className: 'zht-ghost', disabled: sending || !hasStrokes, onClick: undoStroke }, h(UndoIcon, { size: 15 }), t('undo')),
              h('button', { type: 'button', className: 'zht-ghost', disabled: sending || !hasStrokes, onClick: clearStrokes }, t('clear')))),
          h('div', { className: 'zht-question' },
            h('label', { htmlFor: 'zht-question-input' }, t('questionLabel')),
            h('textarea', {
              id: 'zht-question-input', value: question, placeholder: t('questionPlaceholder'),
              disabled: sending, rows: 2, spellCheck: false,
              onChange: (event) => { setQuestion(event.target.value); if (sendError) setSendError('') },
            })))
      }

      const footer = hasImage
        ? h('div', { className: 'zht-footer' },
          h('div', { className: 'zht-note ' + (sendError ? 'error' : '') , role: sendError ? 'alert' : undefined },
            sendError ? h(AlertIcon, { size: 15 }) : h(ShieldIcon, { size: 15 }),
            h('span', null, sendError || noticeText || t('footerHint'))),
          h('div', { className: 'zht-footer-actions' },
            h('button', { type: 'button', className: 'zht-btn ghost', disabled: sending, onClick: requestClose }, t('cancel')),
            h('button', {
              type: 'button', className: 'zht-btn primary zht-send', disabled: sending,
              'aria-busy': sending ? 'true' : 'false', onClick: () => void sendToAi(),
            }, sending ? h('span', { className: 'zht-spinner small', 'aria-hidden': true }) : h(SendIcon, { size: 17 }), sending ? t('sending') : t('send'))))
        : null

      const busyForA11y = sending || loadingFile || mode === 'launching' || mode === 'waiting'
      const statusText = sending
        ? t('sending')
        : loadingFile
          ? t('loadingImage')
          : hasImage
            ? t('imageReady')
            : mode === 'launching'
              ? t('preparing')
              : mode === 'waiting'
                ? t('waitingTitle')
                : mode === 'error'
                  ? (errorText || t('cameraFailed'))
                  : ''

      return h('div', { className: 'zht-mask', onMouseDown: handleBackdrop, role: 'presentation' },
        h('div', {
          className: 'zht-dialog', ref: dialogRef, role: 'dialog', 'aria-modal': 'true',
          'aria-labelledby': titleId, 'aria-describedby': descId, 'aria-busy': busyForA11y ? 'true' : 'false', tabIndex: -1,
        },
          h('div', { className: 'zht-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, statusText),
          h('div', { className: 'zht-head' },
            h('div', { className: 'zht-head-text' },
              h('h2', { id: titleId }, t('dialogTitle')),
              h('p', { id: descId }, t('dialogSubtitle'))),
            h('button', { type: 'button', className: 'zht-close', 'aria-label': t('close'), title: t('close'), disabled: sending, onClick: requestClose }, h(CloseIcon, { size: 20 }))),
          h('div', { className: 'zht-main' }, content),
          footer,
          h('input', {
            type: 'file', ref: fileInputRef, accept: 'image/*', tabIndex: -1,
            'aria-hidden': 'true', style: { display: 'none' }, onChange: handleFileChange,
          })))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'zhantai-question: locale dictionaries')
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'zhantai-question',
          order: 20,
          label: () => ctx.locale.bind(NS)('launch'),
        }, (props) => h(Launcher, { ...props, ctx })))
      },
    }
  },
})
