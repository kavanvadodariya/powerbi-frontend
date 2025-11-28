import React, { useState, useRef } from "react";
import axios from "axios";
import MockApi from "../mockApi";
import SummaryCard from "./SummaryCard";

export default function UploadDashboard() {
  const [filePreview, setFilePreview] = useState(null); // { url, file }
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [progressText, setProgressText] = useState(null);
  const inputRef = useRef(null);

  const handlePickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    // revoke previous object URL to avoid memory leak
    if (filePreview?.url) URL.revokeObjectURL(filePreview.url);
    setFilePreview({ url: URL.createObjectURL(f), file: f });
    setSummary(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const file = filePreview?.file;
    if (!file) {
      alert("Please choose a file first.");
      return;
    }

    setLoading(true);
    setProgressText("Preparing upload...");
    try {
      const form = new FormData();
      form.append("file", file);

      const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

      const res = await axios.post(`${API_BASE}/api/upload`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 120000,
        onUploadProgress: (ev) => {
          if (ev.total) {
            const pct = Math.round((ev.loaded / ev.total) * 100);
            setProgressText(`Uploading... ${pct}%`);
          } else {
            setProgressText("Uploading...");
          }
        },
      });

      setProgressText("Processing...");
      if (res.data && res.data.ok) {
        const serverSummary = res.data.summary || {
          executive_summary: res.data.ocrPreview || "No summary returned",
          key_insights: [],
          trend_analysis: "",
          recommendations: [],
          two_min_speech: "",
        };

        setSummary(serverSummary);
        setHistory((h) => [
          {
            id: Date.now(),
            title: serverSummary.title || "Uploaded Dashboard",
            date: new Date().toLocaleString(),
            snippet: (serverSummary.executive_summary || "").slice(0, 80) + "...",
          },
          ...h,
        ]);
      } else {
        console.warn("Unexpected server response:", res.data);
        // fallback to mock summarizer
        const result = await MockApi.summarizeMock();
        setSummary(result);
      }
    } catch (err) {
      console.error("Upload error:", err.response?.data || err.message);
      alert("Upload failed — falling back to local summarizer. Check backend is running and CORS is enabled.");
      const result = await MockApi.summarizeMock();
      setSummary(result);
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  const handleReset = () => {
    if (filePreview?.url) URL.revokeObjectURL(filePreview.url);
    setFilePreview(null);
    setSummary(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleLoadHistory = (item) => {
    // simple load: show a sample or a stored summary
    // if you store full summary in history later, load it here
    setSummary(MockApi.sampleSummary());
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-500 flex items-center justify-center text-white font-bold">PB</div>
          <div>
            <h1 className="text-2xl font-semibold">PowerBI Dashboard Summarizer</h1>
            <p className="text-sm text-gray-600">Upload a dashboard image and get executive summaries, insights and recommendations.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right text-sm">
            <div className="text-gray-500">Plan</div>
            <div className="font-medium">Free • 2 uploads left</div>
          </div>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-md">Upgrade</button>
        </div>
      </header>

      <main className="grid grid-cols-12 gap-6">
        <section className="col-span-8">
          <div className="bg-white p-5 rounded-lg shadow-sm mb-6">
            <h2 className="text-lg font-semibold mb-2">Upload dashboard</h2>
            <p className="text-sm text-gray-600 mb-4">Accepted: PNG, JPG, PDF. For best results use high-resolution screenshots.</p>

            <form onSubmit={handleUpload} className="flex gap-4 items-center">
              <label className="flex-1">
                <div className="border-2 border-dashed border-gray-200 rounded-md p-6 text-center cursor-pointer hover:border-indigo-300">
                  {filePreview ? (
                    <img src={filePreview.url} alt="preview" className="mx-auto max-h-40 object-contain" />
                  ) : (
                    <div>
                      <div className="text-gray-400">Drop an image here or</div>
                      <div className="mt-2 font-medium text-indigo-600 underline">Choose file</div>
                    </div>
                  )}
                </div>
                <input
                  ref={inputRef}
                  onChange={handlePickFile}
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                />
              </label>

              <div className="w-44 flex flex-col gap-2">
                <button disabled={!filePreview || loading} className="bg-indigo-600 text-white px-4 py-2 rounded-md">
                  {loading ? "Processing..." : "Summarize"}
                </button>
                <button type="button" onClick={handleReset} className="border rounded-md px-3 py-2 bg-white">Reset</button>
                <div className="text-xs text-gray-500 mt-2">Uploads this month: 3/10</div>
                {progressText && <div className="text-xs text-gray-500 mt-1">Status: {progressText}</div>}
              </div>
            </form>
          </div>

          {summary ? (
            <SummaryCard summary={summary} />
          ) : (
            <div className="bg-white p-5 rounded-lg shadow-sm text-center text-gray-500">No summary yet — upload a dashboard to see insights.</div>
          )}
        </section>

        <aside className="col-span-4">
          <div className="bg-white p-5 rounded-lg shadow-sm mb-6">
            <h4 className="font-semibold mb-3">Recent summaries</h4>
            <div className="flex flex-col gap-3">
              {history.length === 0 ? <div className="text-sm text-gray-500">No recent items.</div> : history.map((h) => (
                <div key={h.id} className="flex items-start justify-between p-3 border rounded">
                  <div>
                    <div className="font-medium">{h.title}</div>
                    <div className="text-xs text-gray-500">{h.date}</div>
                    <div className="text-sm text-gray-700 mt-1">{h.snippet}</div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => handleLoadHistory(h)} className="text-xs px-2 py-1 border rounded">Load</button>
                    <button onClick={() => setHistory(history.filter(x => x.id !== h.id))} className="text-xs px-2 py-1 border rounded">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg shadow-sm">
            <h4 className="font-semibold mb-2">Upload tips</h4>
            <ul className="text-sm text-gray-700 list-disc pl-5">
              <li>Use high-resolution screenshots (minimum 1000px wide).</li>
              <li>Crop out unrelated UI elements.</li>
              <li>Prefer images with clear axis labels and legends.</li>
            </ul>

            <div className="mt-4">
              <h5 className="font-medium">Want PPT export?</h5>
              <p className="text-sm text-gray-600">Upgrade to Pro for PPT and TTS exports.</p>
              <button className="mt-3 w-full bg-indigo-600 text-white py-2 rounded">Upgrade to Pro</button>
            </div>
          </div>
        </aside>
      </main>

      <footer className="mt-8 text-center text-sm text-gray-500">© {new Date().getFullYear()} PowerBI Summarizer — built with ♥</footer>
    </div>
  );
}
