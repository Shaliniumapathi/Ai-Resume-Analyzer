import { useState } from "react";
import Navbar from "./Components/Navbar";
import FileUpload from "./Components/FileUpload";
import ResultCard from "./Components/ResultCard";
import Loader from "./Components/Loder";
import "./styles/main.css";

function App() {
  const [file, setFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileSelect = (f) => {
    setFile(f);
    setAnalysis(null);
    setError(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF file.");
      return;
    }

    setAnalysis(null);
    setError(null);
    const formData = new FormData();
    formData.append("resume", file);

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5001/api/analyze", {
        method: "POST",
        body: formData
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.message || data.feedback || "Server returned an error");
        setAnalysis(null);
      } else {
        setAnalysis(data.analysis || null);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Network error");
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Navbar />

      <div className="card">
        <FileUpload onFileSelect={handleFileSelect} />

        <div style={{ marginTop: 16 }}>
          <button onClick={handleUpload} disabled={!file || loading}>
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </div>

        {error && (
          <div className="card" style={{ borderLeft: '4px solid #ef4444', color: '#b91c1c' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading && <Loader />}
      </div>

      {analysis && (
        <div style={{ width: '100%', maxWidth: 800, marginTop: 20 }}>
          <ResultCard analysis={analysis} />
        </div>
      )}
    </div>
  );
}

export default App;