export default function Header({ total, open, done }) {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="masthead">
      <div className="masthead__title-row">
        <h1 className="masthead__title">Ledger</h1>
        <span className="masthead__subtitle">a running record of work</span>
      </div>
      <div className="masthead__meta">
        <span className="masthead__date">{today}</span>
        <div className="masthead__tally" aria-label="Task summary">
          <span>
            <strong>{total}</strong> logged
          </span>
          <span className="masthead__divider">/</span>
          <span>
            <strong>{open}</strong> open
          </span>
          <span className="masthead__divider">/</span>
          <span>
            <strong>{done}</strong> closed
          </span>
        </div>
      </div>
    </header>
  );
}
