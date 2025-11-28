import React from 'react';

export default function SummaryCard({ summary }) {
  return (
    <div className="bg-white p-5 rounded-lg shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-semibold">Executive Summary</h3>
          <p className="text-gray-700 mt-2">{summary.executive_summary}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button className="px-3 py-1 border rounded">Export PDF</button>
          <button className="px-3 py-1 border rounded">Export PPT</button>
          <button className="px-3 py-1 border rounded">Play TTS</button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="p-4 border rounded">
          <h4 className="font-medium mb-2">Key Insights</h4>
          <ul className="list-disc pl-5 text-gray-700">
            {summary.key_insights.map((k, i) => (
              <li key={i} className="mb-1">{k}</li>
            ))}
          </ul>
        </div>

        <div className="p-4 border rounded">
          <h4 className="font-medium mb-2">Trend Analysis</h4>
          <p className="text-gray-700">{summary.trend_analysis}</p>

          <h4 className="font-medium mt-4 mb-2">Recommendations</h4>
          <ul className="list-disc pl-5 text-gray-700">
            {summary.recommendations.map((r, i) => (
              <li key={i} className="mb-1">{r}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <h4 className="font-medium mb-2">2-minute spoken summary</h4>
        <div className="p-3 bg-gray-50 rounded text-gray-800">{summary.two_min_speech}</div>
      </div>
    </div>
  );
}
