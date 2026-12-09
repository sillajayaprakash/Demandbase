export function Header({ onMenuToggle }) {
  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>
        <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>
          B2B Sales &amp; Marketing Intelligence
        </span>
      </div>
      <div className="header-right">
        <span>Workspace: Demo</span>
      </div>
    </header>
  );
}
