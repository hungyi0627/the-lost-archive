import { DEFAULT_PARAMS, GenerationParams } from "@/engines/GenerationEngine";

const STORAGE_KEY = "the_lost_archive_records";

export function encodeParamsToURL(params: GenerationParams): string {
  const url = new URL(window.location.href);
  url.searchParams.set("seed", params.seed);
  url.searchParams.set("f", params.form.toFixed(2));
  url.searchParams.set("d", params.density.toFixed(2));
  url.searchParams.set("m", params.motion.toFixed(2));
  url.searchParams.set("c", params.chaos.toFixed(2));
  url.searchParams.set("col", params.color.toFixed(2));
  url.searchParams.set("t", params.texture.toFixed(2));
  return url.toString();
}

export function decodeParamsFromURL(search: string): GenerationParams | null {
  const sp = new URLSearchParams(search);
  const seed = sp.get("seed");
  if (!seed) return null;

  const parseNum = (key: string, fallback: number) => {
    const val = parseFloat(sp.get(key) ?? "");
    return Number.isFinite(val) ? Math.min(Math.max(val, 0), 1) : fallback;
  };

  return {
    seed: seed.slice(0, 16).toUpperCase(),
    form: parseNum("f", DEFAULT_PARAMS.form),
    density: parseNum("d", DEFAULT_PARAMS.density),
    motion: parseNum("m", DEFAULT_PARAMS.motion),
    chaos: parseNum("c", DEFAULT_PARAMS.chaos),
    color: parseNum("col", DEFAULT_PARAMS.color),
    texture: parseNum("t", DEFAULT_PARAMS.texture),
  };
}

export function saveToLocalArchive(params: GenerationParams): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list: GenerationParams[] = raw ? JSON.parse(raw) : [];
    const filtered = list.filter((item) => item.seed !== params.seed);
    const next = [params, ...filtered].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next.length;
  } catch {
    return 1;
  }
}

// 匯出沙丘琥珀金 × 粗獷主義建築網格 3:4 藝術海報（1440 x 1920）
export function exportArtworkPoster(
  webglCanvas: HTMLCanvasElement,
  params: GenerationParams
) {
  const width = 1440;
  const height = 1920;
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext("2d");
  if (!ctx) return;

  const margin = 84;
  const innerW = width - margin * 2;

  // 1. 厄拉科斯深黑岩底色
  ctx.fillStyle = "#0C0907";
  ctx.fillRect(0, 0, width, height);

  // 2. 粗獷主義外框與四角定位線
  ctx.strokeStyle = "rgba(201, 179, 150, 0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(margin, margin, innerW, height - margin * 2);

  // 頂部標題區塊
  const headerBottom = margin + 170;
  ctx.beginPath();
  ctx.moveTo(margin, headerBottom);
  ctx.lineTo(width - margin, headerBottom);
  ctx.stroke();

  // 左側主標題
  ctx.fillStyle = "#EFE3D0";
  ctx.font = '300 58px Georgia, "Times New Roman", serif';
  ctx.textAlign = "left";
  ctx.fillText("THE LOST ARCHIVE", margin + 36, margin + 88);

  ctx.fillStyle = "#C87A3B";
  ctx.font = '400 20px "Courier New", monospace';
  ctx.fillText("ARRAKIS GENERATIVE MONOLITH // 35MM", margin + 36, margin + 132);

  // 右側標本編號框
  ctx.textAlign = "right";
  ctx.fillStyle = "#EFE3D0";
  ctx.font = '700 28px "Courier New", monospace';
  ctx.fillText(params.seed, width - margin - 36, margin + 84);

  ctx.fillStyle = "rgba(201, 179, 150, 0.65)";
  ctx.font = '400 18px "Courier New", monospace';
  ctx.fillText("SPECIMEN RECORD", width - margin - 36, margin + 124);

  // 3. 中央 3D 作品畫布區
  const artTop = headerBottom + 36;
  const artH = 1240;
  const artX = margin + 36;
  const artW = innerW - 72;

  const srcRatio = webglCanvas.width / webglCanvas.height;
  const dstRatio = artW / artH;
  let sx = 0,
    sy = 0,
    sw = webglCanvas.width,
    sh = webglCanvas.height;

  if (srcRatio > dstRatio) {
    sw = webglCanvas.height * dstRatio;
    sx = (webglCanvas.width - sw) / 2;
  } else {
    sh = webglCanvas.width / dstRatio;
    sy = (webglCanvas.height - sh) / 2;
  }

  ctx.drawImage(webglCanvas, sx, sy, sw, sh, artX, artTop, artW, artH);

  // 琥珀烈日光暈疊加
  const leak = ctx.createRadialGradient(
    artX + artW * 0.2,
    artTop + artH * 0.16,
    40,
    artX + artW * 0.2,
    artTop + artH * 0.16,
    artW * 0.85
  );
  leak.addColorStop(0, `rgba(217, 130, 54, ${0.16 + params.texture * 0.24})`);
  leak.addColorStop(0.5, "rgba(200, 122, 59, 0.06)");
  leak.addColorStop(1, "rgba(12, 9, 7, 0)");
  ctx.fillStyle = leak;
  ctx.fillRect(artX, artTop, artW, artH);

  // 畫布琥珀細框與四角粗獷主義準星
  ctx.strokeStyle = "rgba(200, 122, 59, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(artX, artTop, artW, artH);

  const tick = 22;
  ctx.strokeStyle = "#C87A3B";
  ctx.lineWidth = 3;
  // 左上、右上、左下、右下 L 型準星
  const corners = [
    [artX, artTop, 1, 1],
    [artX + artW, artTop, -1, 1],
    [artX, artTop + artH, 1, -1],
    [artX + artW, artTop + artH, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * tick);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * tick, cy);
    ctx.stroke();
  });

  // 4. 底部粗獷主義數據網格
  const footerTop = artTop + artH + 36;
  ctx.strokeStyle = "rgba(201, 179, 150, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, footerTop);
  ctx.lineTo(width - margin, footerTop);
  ctx.stroke();

  // 6 欄參數矩陣
  const metrics = [
    ["FORM", Math.round(params.form * 100)],
    ["DENSITY", Math.round(params.density * 100)],
    ["MOTION", Math.round(params.motion * 100)],
    ["CHAOS", Math.round(params.chaos * 100)],
    ["SPICE", Math.round(params.color * 100)],
    ["GRAIN", Math.round(params.texture * 100)],
  ] as const;

  const colW = innerW / 6;
  metrics.forEach(([label, val], idx) => {
    const cx = margin + idx * colW;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(cx, footerTop);
      ctx.lineTo(cx, footerTop + 115);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(201, 179, 150, 0.55)";
    ctx.font = '400 17px "Courier New", monospace';
    ctx.fillText(label, cx + 24, footerTop + 44);

    ctx.fillStyle = "#EFE3D0";
    ctx.font = '700 32px "Courier New", monospace';
    ctx.fillText(String(val).padStart(2, "0"), cx + 24, footerTop + 90);
  });

  // 最底層標語與時間戳記
  const bottomBarY = footerTop + 115;
  ctx.beginPath();
  ctx.moveTo(margin, bottomBarY);
  ctx.lineTo(width - margin, bottomBarY);
  ctx.stroke();

  const timestamp = new Date().toISOString().replace("T", " ").slice(0, 19);
  ctx.textAlign = "left";
  ctx.fillStyle = "#C87A3B";
  ctx.font = '400 20px "Courier New", monospace';
  ctx.fillText("NOTHING EXISTS UNTIL YOU INTERACT.", margin + 36, bottomBarY + 62);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(201, 179, 150, 0.6)";
  ctx.fillText(`UTC ${timestamp}`, width - margin - 36, bottomBarY + 62);

  // 5. 下載 PNG
  const link = document.createElement("a");
  link.download = `THE-LOST-ARCHIVE-DUNE-${params.seed}.png`;
  link.href = offscreen.toDataURL("image/png");
  link.click();
}