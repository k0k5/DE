function Notification({ notice, onClose }) {
  const icons = { error: "⚠️", warning: "🟡", info: "ℹ️" };

  return (
    <div className={`notice notice-${notice.type}`}>
      <div className="notice-body">
        <span className="notice-icon">{icons[notice.type] || "ℹ️"}</span>
        <div>
          <strong>{notice.title}: </strong>
          <span>{notice.message}</span>
        </div>
      </div>
      <button type="button" className="btn" onClick={onClose}>
        Закрыть
      </button>
    </div>
  );
}

export default Notification;