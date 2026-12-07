import React, { useState } from "react";

export default function ReturnConditionModal({ show, onClose, onSubmit }) {
  const [condition, setCondition] = useState("1.0");

  if (!show) return null;

  const conditions = ["1.0", "0.9", "0.8", "0.7", "0.6", "0.5", "0"];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ width: "350px" }}
      >
        <h4>Chọn tình trạng sách</h4>

        <select
          className="form-select mt-3"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        >
          {conditions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button
          className="btn btn-primary mt-3"
          onClick={() => onSubmit(condition)}
        >
          Xác nhận
        </button>
      </div>
    </div>
  );
}
