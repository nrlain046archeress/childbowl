import { useState, FormEvent } from "react";
import { UserAccount, ForumPost } from "../types";
import { MessageSquare, Heart, Send, PlusCircle, Sparkles } from "lucide-react";

interface ForumProps {
  currentUser: UserAccount | null;
}

export default function Forum({ currentUser }: ForumProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | "picky" | "recipes" | "growth" | "general">("all");
  const [posts, setPosts] = useState<ForumPost[]>([
    {
      id: "post-1",
      authorName: "Sarah Jenkins",
      authorBadge: "🥦 Puree Master",
      role: "Parent of 2yo b",
      timeAgo: "2 hours ago",
      title: "Success! Egg-allergy safe spinach pancakes",
      content: "Hi parents! My toddler Noah is allergic to fresh eggs, but we had amazing success today using applesauce and mashed banana as binders for savory spinach pancakes. He wolfed down 3 pieces! Just combine 1 banana, 1/2 cup pureed spinach, 1/4 cup oat milk, and 1/2 cup buckwheat flour, and fry in a tiny bit of coconut oil.",
      likes: 18,
      repliesCount: 3,
      category: "recipes",
      comments: [
        { id: "com-1", author: "Daniel K.", text: "This is brilliant! My daughter has an egg allergy too, definitely trying tomorrow mornings.", time: "1 hour ago" },
        { id: "com-2", author: "Amina R.", text: "Can we use sweet potato instead of banana? My kid dislikes bananas.", time: "45 mins ago" },
        { id: "com-3", author: "Sarah Jenkins", text: "Yes Amina! Sweet potato puree works beautifully. Just add a tablespoon of organic maple syrup if they want it sweet.", time: "15 mins ago" }
      ]
    },
    {
      id: "post-2",
      authorName: "Marcus Vance",
      authorBadge: "⚖ Growth Watch",
      role: "Parent of 3yo g",
      timeAgo: "1 day ago",
      title: "Is it normal for physical weight to plateau at age 3?",
      content: "Lately my girl Lina's height is shot up by almost 3cm, but her weight has stayed precisely at 14.2kg for three months now. Standard charts say she is still in healthy percentile clusters but her eating is so minimal. Should we introduce calorie-dense meal shakes or let her decide?",
      likes: 12,
      repliesCount: 2,
      category: "growth",
      comments: [
        { id: "com-4", author: "Pediatric Nurse Liz", text: "Marcus! At age 3 growth is naturally more step-like. Height bursts normally precede weight. Avoid processed shakes which trigger glucose reliance. Add avocado or peanut butter to regular plates instead.", time: "18 hours ago" }
      ]
    },
    {
      id: "post-3",
      authorName: "Zoe Chen",
      authorBadge: "🥕 Veggie Explorer",
      role: "Parent of 18mo b",
      timeAgo: "2 days ago",
      title: "The sensory trick of crumb coatings",
      content: "My boy refused chicken thigh pieces due to the slimy/slippery mouthfeel. Today, I coat details in finely crushed organic flaxseed crackers and oven-baked them. Since they were crunchy, he didn't trigger any gag reflex! Texture manipulation is truly magic.",
      likes: 24,
      repliesCount: 0,
      category: "picky",
      comments: []
    }
  ]);

  // Posting States
  const [showAddPost, setShowAddPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<"picky" | "recipes" | "growth" | "general">("general");

  // Comment state mapped by post ID
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const handleCreatePost = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const authorName = currentUser.email.split("@")[0];

    const newPost: ForumPost = {
      id: `post-${Date.now()}`,
      authorName: authorName.charAt(0).toUpperCase() + authorName.slice(1) || "Anonymous Parent",
      authorBadge: "👶 New Member",
      role: `Parent of ${currentUser.childProfile?.age}yo`,
      timeAgo: "Just now",
      title: newPostTitle,
      content: newPostContent,
      likes: 1,
      repliesCount: 0,
      category: newPostCategory,
      comments: []
    };

    setPosts([newPost, ...posts]);
    setNewPostTitle("");
    setNewPostContent("");
    setNewPostCategory("general");
    setShowAddPost(false);
  };

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        return { ...p, likes: p.likes + 1 };
      }
      return p;
    }));
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim() || !currentUser) return;

    const authorName = currentUser.email.split("@")[0];
    const newComment = {
      id: `com-${Date.now()}`,
      author: authorName.charAt(0).toUpperCase() + authorName.slice(1),
      text: text,
      time: "Just now"
    };

    setPosts(posts.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          repliesCount: p.repliesCount + 1,
          comments: [...p.comments, newComment]
        };
      }
      return p;
    }));

    setCommentInputs({ ...commentInputs, [postId]: "" });
  };

  const filteredPosts = selectedCategory === "all" 
    ? posts 
    : posts.filter(p => p.category === selectedCategory);

  return (
    <div className="glass-container rounded-3xl p-6 shadow-xs mb-6">
      {/* HEADER SECTION */}
      <div className="pb-4 mb-4 border-b border-white/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[9px] bg-orange-100 text-orange-850 border border-orange-200/50 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Interactive Community
          </span>
          <h3 className="font-extrabold text-slate-900 text-xl tracking-tight mt-2.5">
            ChildBowl Parent Advisory Forum
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Share tips with other parents navigating child growth benchmarks and food milestones.
          </p>
        </div>

        <div>
          {currentUser ? (
            <button
              id="btn-toggle-new-post"
              onClick={() => setShowAddPost(!showAddPost)}
              className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 shadow-inner" />
              {showAddPost ? "Close Thread Writer" : "Create New Thread"}
            </button>
          ) : (
            <span className="text-[10px] text-slate-400 font-extrabold bg-white/45 px-3 py-2 rounded-xl border border-white/60">
              🔑 Authenticate to create posts
            </span>
          )}
        </div>
      </div>

      {/* CREATE NEW POST DRAWER FORM */}
      {showAddPost && currentUser && (
        <form onSubmit={handleCreatePost} className="bg-white/40 backdrop-blur-xs p-4 rounded-2xl border border-white/60 mb-5 space-y-3 animate-fade-in shadow-xs">
          <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-orange-500" /> Share Feeding Experience
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
            <div className="md:col-span-3">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Thread Title</label>
              <input
                id="forum-post-title"
                type="text"
                required
                placeholder="e.g., Avocado banana mash tips for teething toddler"
                className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
                value={newPostTitle}
                onChange={(e) => setNewPostTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Topic Channel</label>
              <select
                id="forum-post-category"
                className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800 cursor-pointer"
                value={newPostCategory}
                onChange={(e) => setNewPostCategory(e.target.value as any)}
              >
                <option value="recipes">Baby Recipes</option>
                <option value="picky">Picky Eater Solutions</option>
                <option value="growth">Growth Benchmarks</option>
                <option value="general">General Support</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Post Content</label>
            <textarea
              id="forum-post-content"
              required
              rows={3}
              placeholder="Provide a detailed story, recipes ingredients breakdown, or request guidance..."
              className="w-full text-xs glass-input rounded-xl px-2.5 py-2 text-slate-800"
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
            />
          </div>

          <div className="flex justify-end">
            <button
              id="btn-forum-submit"
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2 px-5 rounded-xl transition shadow-xs cursor-pointer"
            >
              Post to community
            </button>
          </div>
        </form>
      )}

      {/* FILTER BUTTON SEGMENTS */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 border-b border-white/50 mb-4 select-none">
        {(["all", "picky", "recipes", "growth", "general"] as const).map((cat) => (
          <button
            key={cat}
            id={`tab-forum-cat-${cat}`}
            onClick={() => setSelectedCategory(cat)}
            className={`text-[10px] py-1.5 px-3.5 rounded-xl capitalize font-bold transition shrink-0 cursor-pointer duration-200 ${
              selectedCategory === cat
                ? "bg-orange-500 text-white font-extrabold shadow-xs"
                : "bg-white/45 text-slate-650 hover:bg-white/80 border border-transparent hover:border-white/20"
            }`}
          >
            {cat === "picky" ? "Picky Eater Tricks" : cat === "recipes" ? "BLW Recipes" : cat === "growth" ? "Growth Monitor" : cat + " Channel"}
          </button>
        ))}
      </div>

      {/* POSTS TIMELINE LOOP */}
      <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
        {filteredPosts.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-6 text-center font-bold">No discussions created in this channel yet.</p>
        ) : (
          filteredPosts.map((post) => (
            <div key={post.id} className="bg-white/40 backdrop-blur-xs p-4.5 rounded-2xl border border-white/60 space-y-3 shadow-xs animate-fade-in">
              <div className="flex justify-between items-start gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-orange-100 border border-orange-200/50 flex items-center justify-center font-extrabold text-xs text-orange-850 shadow-inner">
                    {post.authorName[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-800">{post.authorName}</span>
                      <span className="text-[9px] bg-orange-100 text-orange-850 font-extrabold px-1.5 py-0.5 rounded border border-orange-200/30">{post.authorBadge}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">{post.role} • {post.timeAgo}</span>
                  </div>
                </div>
                <span className="text-[8.5px] font-extrabold text-slate-500 bg-white/70 border border-white/90 px-2 py-0.5 rounded uppercase">
                  {post.category}
                </span>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-900 text-sm leading-tight">{post.title}</h4>
                <p className="text-slate-700 text-xs leading-relaxed mt-1">{post.content}</p>
              </div>

              {/* POST FOOTER LIKES & REPLIES ACTIONS */}
              <div className="flex items-center gap-4 text-xs font-bold text-slate-500 border-t border-b border-white/50 py-2">
                <button
                  id={`btn-forum-like-${post.id}`}
                  onClick={() => handleLikePost(post.id)}
                  className="flex items-center gap-1.5 text-orange-600 hover:text-orange-700 transition cursor-pointer"
                >
                  <Heart className="w-4 h-4 text-orange-500 hover:fill-orange-500" />
                  <span>{post.likes} Helpful</span>
                </button>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <MessageSquare className="w-4 h-4 text-slate-440" />
                  <span>{post.repliesCount} Comments</span>
                </div>
              </div>

              {/* COMMENT LOOP VIEW */}
              {post.comments.length > 0 && (
                <div className="bg-white/40 p-3 rounded-xl border border-white/60 space-y-2 max-h-40 overflow-y-auto text-xs shadow-inner">
                  {post.comments.map((com) => (
                    <div key={com.id} className="border-b border-slate-200/30 pb-1.5 last:border-0 last:pb-0">
                      <div className="flex items-center gap-1.5 font-bold text-[10px]">
                        <span className="text-slate-800">{com.author}</span>
                        <span className="text-[9px] text-slate-400 font-semibold">{com.time}</span>
                      </div>
                      <p className="text-slate-600 mt-0.5 leading-relaxed text-[11px] font-semibold">{com.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* WRITE NEW COMMENT ELEMENT */}
              {currentUser ? (
                <div className="flex gap-2 pt-1">
                  <input
                    id={`inp-comment-${post.id}`}
                    type="text"
                    required
                    placeholder="Contribute your experience or solution..."
                    value={commentInputs[post.id] || ""}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    className="flex-1 text-xs glass-input rounded-xl px-2.5 py-1.5 text-slate-850"
                  />
                  <button
                    id={`btn-comment-submit-${post.id}`}
                    onClick={() => handleAddComment(post.id)}
                    className="bg-orange-550 hover:bg-orange-600 text-white font-bold text-xs p-2 px-3 rounded-xl transition flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-[10px] text-slate-400 text-center select-none font-bold mt-1">🔑 Please login above to comment</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
