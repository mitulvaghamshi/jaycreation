interface ActionBarProps {
  onToggleStyle: () => void;
  onToggleTheme?: () => void;
  onReset: () => void;
  onPrint: () => void;
}

export function ActionBar(
  { onToggleStyle, onToggleTheme, onReset, onPrint }: ActionBarProps,
) {
  return (
    <div className="action-bar no-print">
      <div className="action-container">
        <div className="brand-title">
          <span className="brand-main">JAY CREATION</span>
          <span className="brand-sub">Invoice Manager</span>
        </div>
        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onToggleStyle}
          >
            Style
          </button>
          {onToggleTheme && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onToggleTheme}
            >
              Theme
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Reset
          </button>
          <button type="button" className="btn btn-primary" onClick={onPrint}>
            🖨️ Print
          </button>
        </div>
      </div>
    </div>
  );
}
