/** Server-rendered controls; CSS handles the toggle and all guide rendering. */
export function PreviewGrid() {
  return (
    <>
      <label className="preview-grid-toggle">
        <input
          className="preview-grid-toggle__input"
          type="checkbox"
          defaultChecked
        />
        Grid guides
      </label>
      <div className="preview-grid" aria-hidden="true">
        <div className="preview-grid__document">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} />
          ))}
        </div>
      </div>
    </>
  );
}
