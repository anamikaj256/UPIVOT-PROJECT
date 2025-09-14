import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';

export default function Drill() {
  const { id } = useParams();
  const [drill, setDrill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  // answers state (length will be set to number of questions)
  const [answers, setAnswers] = useState([]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api.getDrill(id)
      .then(data => {
        if (!mounted) return;
        const d = data?.data || null;
        setDrill(d);
        // initialize answers array to match number of questions (fallback to 5)
        const qlen = (d && Array.isArray(d.questions) && d.questions.length) || 5;
        setAnswers(Array.from({ length: qlen }, () => ''));
        setLoading(false);
      })
      .catch(err => {
        if (!mounted) return;
        setError(err);
        setLoading(false);
      });
    return () => { mounted = false; }
  }, [id]);

  function handleChange(i, value) {
    setAnswers(prev => {
      const next = [...prev];
      next[i] = value;
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const payload = { drillId: id, answers };
      const res = await api.postAttempt(payload);
      setResult(res?.data || res);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="muted">Loading drill…</div>;
  if (error) return <div className="error">Error: {String(error.message || error)}</div>;
  if (!drill) return <div className="muted">Drill not found.</div>;

  const questions = Array.isArray(drill.questions) ? drill.questions : [];

  return (
    <div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 6 }}>{drill.title}</h2>
      <p style={{ color: '#6b7280', marginBottom: 16 }}>{drill.description}</p>

      <form onSubmit={handleSubmit} className="form-stack">
        {questions.map((q, i) => {
          // support both 'text' (schema) and 'prompt' (seed)
          const questionText = q.text ?? q.prompt ?? `Question ${i + 1}`;
          return (
            <div key={i}>
              <label className="label">{questionText}</label>
              <textarea
                rows={3}
                className="textarea"
                value={answers[i] ?? ''}
                onChange={(e) => handleChange(i, e.target.value)}
                placeholder={`Your answer for question ${i + 1}`}
              />
            </div>
          );
        })}

        {/* if there were no questions, show fallback fields */}
        {questions.length === 0 && (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={`fallback-${i}`}>
              <label className="label">Answer {i + 1}</label>
              <textarea
                rows={3}
                className="textarea"
                value={answers[i] ?? ''}
                onChange={(e) => handleChange(i, e.target.value)}
                placeholder={`Your answer for question ${i + 1}`}
              />
            </div>
          ))
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
          <button type="submit" className={`btn primary`} disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
            {submitting ? 'Submitting…' : 'Submit Answers'}
          </button>
          {result && (
            <div className="success" style={{ fontSize: 14 }}>
              Score: {result.score ?? result.data?.score ?? '—'}
            </div>
          )}
        </div>
      </form>

      {result?.details && (
        <div style={{ marginTop: 18 }} className="card">
          <h4 style={{ fontWeight: 600, marginBottom: 8 }}>Details</h4>
          <pre className="">{JSON.stringify(result.details, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
