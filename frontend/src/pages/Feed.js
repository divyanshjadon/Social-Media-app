import React, { useContext, useEffect, useState } from 'react';
import { ApiContext } from '../App';

export default function Feed() {
  const { api, navigate } = useContext(ApiContext);
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    fetch(`${api}/posts`).then(r=>r.json()).then(setPosts).catch(console.error);
  }, []);
  return (
    <div className="container">
      <h2>Feed</h2>
      {posts.length===0 ? <p>No posts yet.</p> : posts.map(p=>(
        <article key={p._id} className="post-card">
          <div className="post-head">
            <strong>{p.author?.name}</strong>
            <small>{new Date(p.createdAt).toLocaleString()}</small>
          </div>
          <p>{p.content}</p>
          {p.image && <img src={(process.env.REACT_APP_API_URL || 'http://localhost:5000') + p.image} alt="post" className="post-image" />}
          <div className="post-actions">
            <button onClick={()=>{ fetch(`${api}/posts/${p._id}/like`, { method:'POST', headers:{'Authorization':'Bearer '+localStorage.getItem('token')} }).then(()=>window.location.reload()); }}>
              Like ({p.likes?.length||0})
            </button>
            <button onClick={()=>navigate({ name:'post', id: p._id })}>Comments</button>
          </div>
        </article>
      ))}
    </div>
  );
}
