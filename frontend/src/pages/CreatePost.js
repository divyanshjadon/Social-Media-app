import React, { useContext, useState } from 'react';
import { ApiContext } from '../App';

export default function CreatePost() {
  const { api, navigate } = useContext(ApiContext);
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    const token = localStorage.getItem('token');
    if (!token) return setErr('Login required');
    const form = new FormData();
    form.append('content', content);
    if (image) form.append('image', image);
    const res = await fetch(`${api}/posts`, { method:'POST', headers:{'Authorization':'Bearer '+token}, body: form });
    if (!res.ok) { const d = await res.json(); return setErr(d.error || 'Failed'); }
    navigate({ name: 'feed' });
  };

  return (
    <div className="container">
      <h2>New Post</h2>
      <form onSubmit={submit}>
        <textarea value={content} onChange={e=>setContent(e.target.value)} rows={4} placeholder="What's on your mind?" />
        <input type="file" accept="image/*" onChange={e=>setImage(e.target.files[0])} />
        <button type="submit">Post</button>
        {err && <p className="error">{err}</p>}
      </form>
    </div>
  );
}
