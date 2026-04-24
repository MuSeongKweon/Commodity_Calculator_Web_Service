type Props = {
  searchText: string;
  onChangeSearchText: (value: string) => void;
  onClose: () => void;
};

export function SearchOverlayView({ searchText, onChangeSearchText, onClose }: Props) {
  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="검색">
      <div className="search-panel">
        <input
          autoFocus
          value={searchText}
          onChange={(event) => onChangeSearchText(event.target.value)}
          placeholder="검색"
        />
        <button
          onClick={() => {
            onChangeSearchText('');
            onClose();
          }}
        >
          취소
        </button>
      </div>
      <button className="search-overlay-backdrop" aria-label="검색 닫기" onClick={onClose} />
    </div>
  );
}
