type Props = {
  bottomPadding?: number;
  trailingPadding?: number;
  size?: number;
};

export function ScrollToTopOverlay({ bottomPadding = 16, trailingPadding = 16, size = 56 }: Props) {
  return (
    <button
      className="scroll-to-top"
      style={{ width: size, height: size, right: trailingPadding, bottom: bottomPadding }}
      aria-label="최상단으로 이동"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      ↑
    </button>
  );
}
