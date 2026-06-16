'use client';

import React, { useState, useEffect } from 'react';
import { Send, Users, Award, Heart, MessageSquare, Plus, Check, Trophy, Sparkles } from 'lucide-react';
import { mockDB } from '@/lib/supabase';

interface CommunityProps {
  user: any;
  updateUserPoints: (points: number) => void;
}

export default function Community({ user, updateUserPoints }: CommunityProps) {
  const [posts, setPosts] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'leaderboard'>('feed');

  // Load posts & leaderboard
  useEffect(() => {
    setPosts(mockDB.getCommunityPosts());
    setLeaderboard(mockDB.getLeaderboard());
  }, []);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newPost = mockDB.addPost(newPostContent);
    setPosts(prev => [newPost, ...prev]);
    setNewPostContent('');

    // Reward points for community contribution
    updateUserPoints(20);
    mockDB.addNotification(
      'Eco Tip Shared!',
      'You earned 20 credits for posting a green tip to the community feed!',
      'challenge'
    );
  };

  const handleLikePost = (postId: string) => {
    const updated = mockDB.likePost(postId);
    setPosts(updated);
  };

  return (
    <div className="glass-panel rounded-3xl p-6 relative border border-emerald-500/15">
      
      {/* Header controls */}
      <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-emerald-400" />
          <h4 className="font-outfit font-bold text-lg text-emerald-100">EcoPulse Network</h4>
        </div>

        {/* Tab Selector */}
        <div className="flex gap-1.5 bg-emerald-950/45 p-1 rounded-xl border border-emerald-500/10">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'feed'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10'
                : 'text-emerald-100/60 hover:text-emerald-300'
            }`}
          >
            Social Feed
          </button>
          
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'leaderboard'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/10'
                : 'text-emerald-100/60 hover:text-emerald-300'
            }`}
          >
            Leaderboard
          </button>
        </div>
      </div>

      {activeTab === 'feed' ? (
        <div className="space-y-5">
          {/* Post composer */}
          {user ? (
            <form onSubmit={handleCreatePost} className="bg-emerald-950/45 border border-emerald-500/10 p-3.5 rounded-2xl flex gap-3">
              <img
                src={user.avatar_url}
                alt={user.full_name}
                className="h-9 w-9 rounded-xl border border-emerald-500/20 object-cover shrink-0"
              />
              <div className="flex-1 space-y-3">
                <textarea
                  rows={2}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share a sustainability tip, eco achievement, or commute updates..."
                  className="w-full bg-transparent border-none focus:outline-none text-emerald-100 placeholder-emerald-400/40 text-xs resize-none"
                  required
                />
                
                <div className="flex justify-between items-center pt-2 border-t border-emerald-500/5">
                  <span className="text-[10px] text-emerald-400/50 font-bold uppercase tracking-wider">Eco tip share bonus: +20 pts</span>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white rounded-xl shadow-lg border border-emerald-400/20 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    Post Tip <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="bg-emerald-950/20 border border-emerald-500/10 p-4 rounded-2xl text-center text-xs text-emerald-300/50">
              Please sign in to share posts and tips with the community.
            </div>
          )}

          {/* Posts Feed list */}
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {posts.map((post) => (
              <div key={post.id} className="bg-emerald-950/35 border border-emerald-500/10 p-4 rounded-2xl space-y-3 transition-all hover:border-emerald-500/20">
                
                {/* User Header */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={post.user_avatar}
                      alt={post.user_name}
                      className="h-8 w-8 rounded-xl border border-emerald-500/20 object-cover"
                    />
                    <div>
                      <h5 className="font-bold text-xs text-emerald-100">{post.user_name}</h5>
                      <span className="text-[9px] text-emerald-400/50">{new Date(post.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                  
                  <span className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/15">
                    <Award className="h-3 w-3 text-emerald-400" /> Active Member
                  </span>
                </div>

                {/* Body Content */}
                <p className="text-xs text-emerald-200 leading-relaxed font-light">{post.content}</p>

                {/* Action Row */}
                <div className="flex gap-4 pt-2 border-t border-emerald-500/5 text-emerald-300/70 text-[10px]">
                  <button
                    onClick={() => handleLikePost(post.id)}
                    className={`flex items-center gap-1 transition-all ${
                      post.likedByMe ? 'text-red-400 font-bold' : 'hover:text-red-300'
                    }`}
                  >
                    <Heart className={`h-4.5 w-4.5 ${post.likedByMe ? 'fill-current' : ''}`} />
                    <span>{post.likes} Likes</span>
                  </button>

                  <div className="flex items-center gap-1 hover:text-emerald-300 cursor-pointer">
                    <MessageSquare className="h-4.5 w-4.5" />
                    <span>{post.comments_count} Comments</span>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Leaderboards Grid */
        <div className="space-y-4">
          <div className="bg-emerald-950/25 p-3 rounded-2xl border border-emerald-500/10 text-center flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-300">Live Global Bracket Standings</span>
            <span className="flex items-center gap-1 text-[9px] font-bold text-yellow-400 uppercase tracking-wider bg-yellow-500/15 px-2.5 py-0.5 rounded border border-yellow-500/30">
              <Trophy className="h-3 w-3 text-yellow-400 animate-pulse" /> Ranked Weekly
            </span>
          </div>

          <div className="divide-y divide-emerald-500/10 max-h-[320px] overflow-y-auto pr-1">
            {leaderboard.map((item, idx) => {
              const isMe = item.user_id === user?.id || item.user_id === 'mock-user-123';
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between py-3 px-2 transition-all ${
                    isMe
                      ? 'bg-emerald-500/15 border border-emerald-400/20 rounded-xl my-1'
                      : 'hover:bg-emerald-500/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className="w-6 text-center">
                      {item.rank === 1 && <Trophy className="h-4.5 w-4.5 text-yellow-400 mx-auto" />}
                      {item.rank === 2 && <Trophy className="h-4.5 w-4.5 text-gray-400 mx-auto" />}
                      {item.rank === 3 && <Trophy className="h-4.5 w-4.5 text-amber-600 mx-auto" />}
                      {item.rank > 3 && <span className="text-xs font-mono font-bold text-emerald-400">{item.rank}</span>}
                    </div>

                    <img
                      src={item.avatar_url}
                      alt={item.username}
                      className="h-8 w-8 rounded-xl border border-emerald-500/20 object-cover"
                    />

                    <div>
                      <h6 className={`text-xs font-bold ${isMe ? 'text-yellow-400 font-extrabold' : 'text-emerald-100'}`}>
                        {item.username}
                      </h6>
                      <span className="text-[9px] text-emerald-400/50">Eco Enthusiast</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-extrabold font-outfit text-emerald-300">
                      {isMe ? (user?.points || item.score) : item.score} <span className="text-[9px] font-normal text-emerald-400/50">pts</span>
                    </p>
                    <span className="text-[9px] text-emerald-500 font-medium">Rank Delta: +0</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
