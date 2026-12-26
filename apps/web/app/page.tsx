import Link from "next/link";
const stories = [
  { name: "Votre story", initials: "+", own: true },
  { name: "Maya", initials: "M" },
  { name: "Lucas", initials: "L" },
  { name: "Amira", initials: "A" },
  { name: "Noah", initials: "N" },
];

const posts = [
  { name: "Maya Chen", handle: "@mayachen", place: "Tokyo, Japan", time: "12 min", initials: "MC", text: "A little reminder to look up, slow down, and enjoy where you are. 🌿", tag: "#MomentsThatMatter", image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=85", likes: "2.4k", comments: "184" },
  { name: "Lucas Martin", handle: "@lucasm", place: "Lisbon, Portugal", time: "38 min", initials: "LM", text: "Golden hour never gets old.", tag: "#DiscoverTheWorld", image: "https://images.unsplash.com/photo-1555881400-74d7acaacea5?auto=format&fit=crop&w=1200&q=85", likes: "986", comments: "52" },
];

export default function Home() {
  return <main className="shell">
    <aside className="sidebar">
      <a className="brand" href="#top"><span className="brand-mark">s</span><span>SANKO</span></a>
      <div className="side-label">MENU</div>
      <nav className="nav-list">
        <a className="nav-item active" href="#feed"><span>⌂</span> Home</a>
        <a className="nav-item" href="#explore"><span>⌕</span> Explore</a>
        <a className="nav-item" href="#messages"><span>✉</span> Messages <i>3</i></a>
        <a className="nav-item" href="#sanko-tv"><span>▷</span> Sanko TV</a>
        <a className="nav-item" href="#saved"><span>♡</span> Saved</a>
      </nav>
      <div className="sidebar-bottom"><div className="avatar small">JD</div><div><b>Jordan Davis</b><small>@jordandavis</small></div><span className="more">•••</span></div>
    </aside>

    <section className="main-column" id="feed">
      <header className="topbar"><div><span className="eyebrow">YOUR WORLD, YOUR PEOPLE</span><h1>Home <span className="live-dot" /></h1></div><div style={{display:"flex",alignItems:"center",gap:10}}><Link href="/connexion" style={{color:"#dce5df",textDecoration:"none",fontSize:13,fontWeight:700}}>Connexion</Link><Link href="/inscription" style={{background:"#20d58a",color:"#062014",padding:"10px 14px",borderRadius:10,textDecoration:"none",fontSize:13,fontWeight:800}}>Créer un compte</Link><button className="icon-button" aria-label="Notifications">♧<em /></button></div></header>
      <div className="stories-card"><div className="section-heading"><b>Stories</b><a href="#stories">See all <span>→</span></a></div><div className="stories">{stories.map((story) => <div className="story" key={story.name}><div className={story.own ? "story-ring own" : "story-ring"}><div className="story-avatar">{story.initials}</div></div><small>{story.name}</small></div>)}</div></div>
      <div className="composer"><div className="avatar">JD</div><div className="composer-content"><input aria-label="Create a post" placeholder="What’s happening in your world?" /><div className="composer-actions"><div><button>▧ <span>Photo</span></button><button>▷ <span>Video</span></button><button>☺ <span>Feeling</span></button></div><button className="post-button">Create post <span>↗</span></button></div></div></div>
      <div className="feed-heading"><div><span className="eyebrow">THE LATEST</span><h2>Your feed</h2></div><button className="filter-button">For you⌄</button></div>
      {posts.map((post) => <article className="post-card" key={post.handle}><div className="post-header"><div className="avatar">{post.initials}</div><div className="post-author"><b>{post.name} <span className="verified">✓</span></b><small>{post.handle} · {post.place} · {post.time}</small></div><button className="more">•••</button></div><p>{post.text} <a href="#tag">{post.tag}</a></p><img className="post-image" src={post.image} alt="Travel moment shared on Sanko"/><div className="post-stats"><span>♥ {post.likes} likes</span><span>{post.comments} comments · 28 shares</span></div><div className="post-actions"><button>♡ <span>Like</span></button><button>▢ <span>Comment</span></button><button>↗ <span>Share</span></button><button className="save">⌑</button></div></article>)}
      <footer>© 2026 Sanko · The world connects.</footer>
    </section>

    <aside className="right-column"><div className="search"><span>⌕</span><input placeholder="Search Sanko" aria-label="Search Sanko"/></div><section className="right-card welcome"><span className="eyebrow">WELCOME TO SANKO</span><h2>The world<br/>connects here.</h2><p>Discover new perspectives, share your moments and find your people — wherever they are.</p><button>Explore the world <span>→</span></button></section><section className="right-card trends"><div className="section-heading"><b>Trending worldwide</b><a href="#trends">•••</a></div><div className="trend"><small>Travel · Trending</small><b>#HiddenGems</b><small>18.2k posts</small></div><div className="trend"><small>Culture · Popular</small><b>#CreativeMinds</b><small>12.8k posts</small></div><div className="trend"><small>Community · Trending</small><b>#GoodThingsEveryday</b><small>9,420 posts</small></div></section><section className="right-card suggestions"><div className="section-heading"><b>People to discover</b><a href="#people">See all</a></div>{[{n:"Amira Hassan",h:"@amirah",i:"AH"},{n:"Noah Williams",h:"@noahw",i:"NW"},{n:"Sofia Rossi",h:"@sofiar",i:"SR"}].map(p=><div className="person" key={p.h}><div className="avatar small">{p.i}</div><div><b>{p.n}</b><small>{p.h}</small></div><button>Follow</button></div>)}</section><div className="legal">About · Privacy · Terms · Languages<br/>English (Global)</div></aside>
  </main>;
}
