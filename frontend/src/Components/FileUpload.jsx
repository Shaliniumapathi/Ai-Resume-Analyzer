import { useState, useRef } from "react";
import "../styles/main.css";

function FileUpload({ onFileSelect }) {
  const [fileName, setFileName] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  const handleFiles = (f) => {
    if (!f) return;
    const file = f instanceof File ? f : f[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file.");
      return;
    }
    setFileName(file.name);
    onFileSelect(file);
  };

  const handleChange = (e) => handleFiles(e.target.files);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files[0] ? e.dataTransfer.files : null);
  };

  return (
    <div className="upload-card card">
      <h2>Upload your resume</h2>
      <div
        className={`dropzone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current && inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={handleChange}
          style={{ display: 'none' }}
        />
        <p>{fileName || 'Drag & drop a PDF here, or click to choose'}</p>
      </div>

      {fileName && <p className="file-name">Selected: {fileName}</p>}
    </div>
  );
}

export default FileUpload;