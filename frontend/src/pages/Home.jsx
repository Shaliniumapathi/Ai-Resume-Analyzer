import { useState } from "react";
import FileUpload from "../Components/FileUpload";
import ResultCard from "../Components/ResultCard";
import Loader from "../Components/Loder";

function Home() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (file) => {
    setLoading(true);

    const formData = new FormData();
    formData.append("resume", file);

    try {
      const res = await fetch("http://localhost:5001/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data.feedback);
    } catch (error) {
      console.error(error);
      setResult("Error analyzing resume");
    }

    setLoading(false);
  };

  return (
    <div className="app-container">
      <h1 className="title">AI Resume Analyzer</h1>

      <div className="card">
        <FileUpload onAnalyze={handleAnalyze} />
      </div>

      <div className="card">
        {loading && <Loader />}
        {result && <ResultCard result={result} />}
      </div>
    </div>
  );
}

export default Home;