"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";

export default function FeedbackForm({ complaintId }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!rating) return setError("Please select a star rating.");
    setSaving(true);
    const res = await fetch(`/api/complaints/${complaintId}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, feedback }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setError(json.error || "Could not save feedback.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card">
      <div className="card-header"><h2 className="card-title">Rate the resolution</h2></div>
      <div className="space-y-3 p-5">
        <p className="text-sm text-slate-600">Your complaint was resolved. How satisfied are you?</p>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} aria-label={`${n} star`}>
              <Star size={28} className={(hover || rating) >= n ? "fill-gold-500 text-gold-500" : "text-slate-300"} />
            </button>
          ))}
        </div>
        <textarea className="input" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Any comments? (optional)" maxLength={500} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full" disabled={saving}>{saving && <Loader2 className="animate-spin" size={16} />} Submit feedback</button>
      </div>
    </form>
  );
}
