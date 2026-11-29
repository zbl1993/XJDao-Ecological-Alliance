/**
 * 生态联盟商标（手绘原稿复原为矢量）
 * 圆环 = 边界；内里「山脊 / 水波」= 乡土与生长；两点 = 种子。
 * 尺寸由 className 控制（建议 40–56px），颜色与笔画取自原稿。
 */
const WAVE_PATH = "M11.7 49.39 L36.91 37.99 Q41.02 36.14 43.41 39.95 L56.49 60.71 Q58.89 64.52 62.68 62.1 L88.08 45.91";

export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="38.3" stroke="#F08C00" strokeWidth="3" />
      <path d={WAVE_PATH} stroke="#FAB005" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="40.75" cy="51.13" r="3.2" stroke="#F08C00" strokeWidth="2.6" />
      <circle cx="62.29" cy="51.13" r="3.2" stroke="#F08C00" strokeWidth="2.6" />
    </svg>
  );
}
