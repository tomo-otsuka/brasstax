// Module-level Chart.js plugins reading live indices from `pluginOptions`
// so `chart.update()` always reflects the latest slider/Today state.
const pastShadingPlugin = {
  id: "pastShading",
  beforeDatasetsDraw: (chart, _args, pluginOptions) => {
    const {
      ctx,
      chartArea: { top, bottom, left, right },
      scales: { x },
    } = chart;
    const idx = Math.min(
      pluginOptions?.index ?? 0,
      pluginOptions?.maxIndex ?? 0,
    );
    const xCoord = x.getPixelForValue(idx);
    if (!isFinite(xCoord)) return;
    const shadeRight = Math.max(left, Math.min(xCoord, right));
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.fillRect(left, top, shadeRight - left, bottom - top);
    ctx.restore();
  },
};

const todayLinePlugin = {
  id: "todayLine",
  afterDraw: (chart, _args, pluginOptions) => {
    const idx = pluginOptions?.index;
    if (idx === undefined || idx === null) return;
    const {
      ctx,
      chartArea: { top, bottom },
      scales: { x },
    } = chart;
    const xCoord = x.getPixelForValue(idx);
    if (!isFinite(xCoord) || xCoord < x.left || xCoord > x.right) return;
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "rgba(248, 250, 252, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.moveTo(xCoord, top);
    ctx.lineTo(xCoord, bottom);
    ctx.stroke();
    ctx.fillStyle = "rgba(248, 250, 252, 0.8)";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Today", xCoord + 6, top + 12);
    ctx.restore();
  },
};

const verticalLinePlugin = {
  id: "verticalLine",
  afterDraw: (chart, _args, pluginOptions) => {
    const idx = pluginOptions?.index;
    if (idx === undefined || idx === null) return;
    const {
      ctx,
      chartArea: { top, bottom },
      scales: { x },
    } = chart;
    const xCoord = x.getPixelForValue(idx);
    if (isFinite(xCoord) && xCoord >= x.left && xCoord <= x.right) {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.moveTo(xCoord, top);
      ctx.lineTo(xCoord, bottom);
      ctx.stroke();
      ctx.restore();
    }
  },
};

export const CHART_PLUGINS = [
  pastShadingPlugin,
  todayLinePlugin,
  verticalLinePlugin,
];
