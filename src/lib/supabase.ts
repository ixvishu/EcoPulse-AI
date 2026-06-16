import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Initialize real Supabase client only if keys are present
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// High-Fidelity Mock Database / Client Simulating Supabase APIs
class MockDB {
  private getStorage<T>(key: string, defaultVal: T): T {
    if (typeof window === 'undefined') return defaultVal;
    const data = localStorage.getItem(`ecopulse_${key}`);
    return data ? JSON.parse(data) : defaultVal;
  }

  private setStorage<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`ecopulse_${key}`, JSON.stringify(value));
  }

  // --- Users & Auth Mock ---
  getUser() {
    const user = this.getStorage('current_user', {
      id: 'mock-user-123',
      email: 'eco.champion@ecopulse.ai',
      full_name: 'Eco Champion',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      points: 450,
      streak: 5,
      badges: ['leaf-pioneer', 'plastic-warrior'],
    });
    return user;
  }

  updateUser(data: any) {
    const user = { ...this.getUser(), ...data };
    this.setStorage('current_user', user);
    return user;
  }

  // --- Carbon Data ---
  getCarbonData() {
    return this.getStorage('carbon_data', [
      { id: '1', user_id: 'mock-user-123', month: 'Jan', year: 2026, footprint_score: 420, transportation: 180, energy: 150, food: 60, shopping: 20, waste: 10, created_at: new Date().toISOString() },
      { id: '2', user_id: 'mock-user-123', month: 'Feb', year: 2026, footprint_score: 380, transportation: 160, energy: 140, food: 50, shopping: 20, waste: 10, created_at: new Date().toISOString() },
      { id: '3', user_id: 'mock-user-123', month: 'Mar', year: 2026, footprint_score: 310, transportation: 110, energy: 120, food: 50, shopping: 20, waste: 10, created_at: new Date().toISOString() },
      { id: '4', user_id: 'mock-user-123', month: 'Apr', year: 2026, footprint_score: 280, transportation: 90, energy: 110, food: 50, shopping: 20, waste: 10, created_at: new Date().toISOString() },
      { id: '5', user_id: 'mock-user-123', month: 'May', year: 2026, footprint_score: 250, transportation: 70, energy: 100, food: 50, shopping: 20, waste: 10, created_at: new Date().toISOString() },
    ]);
  }

  addCarbonData(record: any) {
    const list = this.getCarbonData();
    const newRecord = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: 'mock-user-123',
      created_at: new Date().toISOString(),
      ...record,
    };
    list.push(newRecord);
    this.setStorage('carbon_data', list);
    return newRecord;
  }

  // --- Challenges ---
  getChallenges() {
    return this.getStorage('challenges', [
      { id: 'ch-1', title: 'Walk or Cycle Instead of Driving', description: 'Replace any car trips under 5km with walking or cycling today.', points: 50, category: 'Transportation', icon: 'Footprints', is_daily: true, completed: false },
      { id: 'ch-2', title: 'Adhere to a 100% Meat-Free Day', description: 'Consume purely vegetarian or vegan meals today to lower methane output.', points: 40, category: 'Food', icon: 'Salad', is_daily: true, completed: false },
      { id: 'ch-3', title: 'Zero Single-Use Plastics', description: 'Do not use single-use bags, plastic cups, straws, or plastic wrap.', points: 60, category: 'Waste', icon: 'Trash2', is_daily: true, completed: false },
      { id: 'ch-4', title: 'Unplug Standby Electronics', description: 'Unplug chargers, laptops, and consoles when not in use to avoid phantom loads.', points: 30, category: 'Energy', icon: 'ZapOff', is_daily: true, completed: false },
    ]);
  }

  completeChallenge(id: string) {
    const list = this.getChallenges();
    const index = list.findIndex(c => c.id === id);
    if (index !== -1 && !list[index].completed) {
      list[index].completed = true;
      this.setStorage('challenges', list);
      
      // Update user points and streak
      const user = this.getUser();
      user.points += list[index].points;
      user.streak += 1;
      // Check for badges
      if (user.points >= 600 && !user.badges.includes('carbon-slayer')) {
        user.badges.push('carbon-slayer');
        this.addNotification('New Badge Earned!', 'Congratulations! You unlocked the Carbon Slayer badge.', 'achievement');
      }
      this.updateUser(user);

      // Add to achievements
      const achievements = this.getAchievements();
      achievements.push({
        id: Math.random().toString(36).substr(2, 9),
        user_id: 'mock-user-123',
        challenge_id: id,
        completed_at: new Date().toISOString(),
        points_earned: list[index].points,
      });
      this.setStorage('achievements', achievements);
      this.addNotification('Challenge Completed!', `You earned ${list[index].points} points for: ${list[index].title}`, 'challenge');
    }
    return list;
  }

  getAchievements() {
    return this.getStorage('achievements', [
      { id: 'ach-p1', user_id: 'mock-user-123', challenge_id: 'ch-1', completed_at: new Date().toISOString(), points_earned: 50 }
    ]);
  }

  // --- Marketplace ---
  getMarketplace() {
    return this.getStorage('marketplace', [
      { id: 'prod-1', name: 'Premium Bamboo Reusable Bottle', description: 'Insulated organic bamboo water bottle. Keeps drinks cold for 24 hours.', category: 'Lifestyle', price_credits: 200, carbon_saved: 12, image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=400', rating: 4.8 },
      { id: 'prod-2', name: 'Smart Eco Solar Phone Charger', description: 'High-efficiency solar paneled powerbank with 20,000mAh capacity.', category: 'Gadgets', price_credits: 500, carbon_saved: 38, image_url: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&q=80&w=400', rating: 4.9 },
      { id: 'prod-3', name: 'Compostable Organic Fiber Phone Case', description: '100% plant-based compostable case designed for multiple mobile models.', category: 'Accessories', price_credits: 150, carbon_saved: 5, image_url: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&q=80&w=400', rating: 4.5 },
      { id: 'prod-4', name: 'Recycled Ocean Plastic Backpack', description: 'Durable, waterproof commuter backpack crafted entirely from upcycled plastic.', category: 'Lifestyle', price_credits: 400, carbon_saved: 26, image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=400', rating: 4.7 },
    ]);
  }

  // --- Community Posts ---
  getCommunityPosts() {
    return this.getStorage('community_posts', [
      { id: 'post-1', user_id: 'user-2', user_name: 'Sarah Greenleaf', user_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200', content: 'Just cycled 15km to work today! Felt amazing and saved roughly 4.1kg of CO2. Let\'s keep it up! 🚲💚', likes: 24, likedByMe: false, comments_count: 5, comments: [{ user_name: 'John Doe', content: 'Incredible work!' }], created_at: new Date(Date.now() - 3600000).toISOString() },
      { id: 'post-2', user_id: 'user-3', user_name: 'David Woods', user_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', content: 'Fitted my apartment with smart power strips. My phantom energy load has gone down by 18%! Highly recommend checking out smart eco gadgets.', likes: 18, likedByMe: false, comments_count: 2, comments: [], created_at: new Date(Date.now() - 10800000).toISOString() },
    ]);
  }

  likePost(id: string) {
    const posts = this.getCommunityPosts();
    const index = posts.findIndex(p => p.id === id);
    if (index !== -1) {
      if (posts[index].likedByMe) {
        posts[index].likes -= 1;
        posts[index].likedByMe = false;
      } else {
        posts[index].likes += 1;
        posts[index].likedByMe = true;
      }
      this.setStorage('community_posts', posts);
    }
    return posts;
  }

  addPost(content: string) {
    const posts = this.getCommunityPosts();
    const user = this.getUser();
    const newPost = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: user.id,
      user_name: user.full_name,
      user_avatar: user.avatar_url,
      content,
      likes: 0,
      likedByMe: false,
      comments_count: 0,
      comments: [],
      created_at: new Date().toISOString()
    };
    posts.unshift(newPost);
    this.setStorage('community_posts', posts);
    return newPost;
  }

  // --- Notifications ---
  getNotifications() {
    return this.getStorage('notifications', [
      { id: 'not-1', user_id: 'mock-user-123', title: 'Daily Challenge Available', message: 'EcoPulse has generated your 4 personalized daily challenges. Claim them now!', type: 'challenge', is_read: false, created_at: new Date().toISOString() },
      { id: 'not-2', user_id: 'mock-user-123', title: 'Weekly Recap Ready', message: 'Your carbon impact reduced by 8% this week. View the complete AI Report.', type: 'report', is_read: false, created_at: new Date(Date.now() - 86400000).toISOString() },
    ]);
  }

  addNotification(title: string, message: string, type: string) {
    const list = this.getNotifications();
    const newNotif = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: 'mock-user-123',
      title,
      message,
      type,
      is_read: false,
      created_at: new Date().toISOString()
    };
    list.unshift(newNotif);
    this.setStorage('notifications', list);
    return newNotif;
  }

  markNotificationsRead() {
    const list = this.getNotifications();
    list.forEach(n => n.is_read = true);
    this.setStorage('notifications', list);
    return list;
  }

  // --- AI Chats ---
  getChats() {
    return this.getStorage('ai_chats', [
      { id: 'c-1', user_id: 'mock-user-123', message: 'Hello! I\'m EcoPulse AI, your Carbon Coach. How can I help you reduce your environmental footprint today?', response: '', sender: 'ai', created_at: new Date(Date.now() - 60000).toISOString() }
    ]);
  }

  addChat(message: string, response: string, sender: 'user' | 'ai') {
    const list = this.getChats();
    const chat = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: 'mock-user-123',
      message,
      response,
      sender,
      created_at: new Date().toISOString()
    };
    list.push(chat);
    this.setStorage('ai_chats', list);
    return chat;
  }

  // --- Receipts ---
  getReceipts() {
    return this.getStorage('receipts', [
      { id: 'rec-1', user_id: 'mock-user-123', file_name: 'wholefoods_grocery.jpg', file_url: '', parsed_products: 'Grass-Fed Beef, Organic Almond Milk, Plastic Bottle Water, Recycled Toilet Paper', carbon_score: 32.5, status: 'completed', uploaded_at: new Date().toISOString() }
    ]);
  }

  uploadReceipt(fileName: string, parsedProducts: string, carbonScore: number) {
    const receipts = this.getReceipts();
    const newReceipt = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: 'mock-user-123',
      file_name: fileName,
      file_url: '',
      parsed_products: parsedProducts,
      carbon_score: carbonScore,
      status: 'completed',
      uploaded_at: new Date().toISOString()
    };
    receipts.unshift(newReceipt);
    this.setStorage('receipts', receipts);
    
    // Also notify
    this.addNotification('Receipt Analyzed Successfully!', `Extracted ${parsedProducts.split(',').length} items with an estimated score of ${carbonScore} kg CO₂.`, 'receipt');
    return newReceipt;
  }

  // --- Goals ---
  getGoals() {
    return this.getStorage('goals', [
      { id: 'g-1', user_id: 'mock-user-123', title: 'Reduce transport emission by 20%', target_co2: 120, current_co2: 160, status: 'active', deadline: '2026-07-31' },
      { id: 'g-2', user_id: 'mock-user-123', title: 'Switch home electricity to eco-grid', target_co2: 0, current_co2: 110, status: 'active', deadline: '2026-08-15' },
    ]);
  }

  addGoal(title: string, target_co2: number, current_co2: number, deadline: string) {
    const list = this.getGoals();
    const goal = {
      id: Math.random().toString(36).substr(2, 9),
      user_id: 'mock-user-123',
      title,
      target_co2,
      current_co2,
      status: 'active',
      deadline
    };
    list.push(goal);
    this.setStorage('goals', list);
    return goal;
  }

  // --- Leaderboard ---
  getLeaderboard() {
    return this.getStorage('leaderboard', [
      { id: 'lead-1', user_id: 'user-2', username: 'Sarah Greenleaf', score: 620, rank: 1, avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200' },
      { id: 'lead-2', user_id: 'mock-user-123', username: 'Eco Champion (You)', score: 450, rank: 2, avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200' },
      { id: 'lead-3', user_id: 'user-3', username: 'David Woods', score: 410, rank: 3, avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200' },
      { id: 'lead-4', user_id: 'user-4', username: 'Elena Frost', score: 380, rank: 4, avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200' },
    ]);
  }

  // --- Carbon Certificates ---
  getCertificates() {
    return this.getStorage('certificates', [
      {
        id: 'CERT-EP-839210',
        user_id: 'mock-user-123',
        recipient_name: 'Eco Champion',
        project_name: 'Amazon Rainforest Conservation',
        project_category: 'Forestry & Ecosystems',
        amount_kg: 50,
        credits_spent: 250,
        certificate_hash: 'EP-4C8D9E2F1A7B',
        created_at: new Date(Date.now() - 432000000).toISOString()
      }
    ]);
  }

  retireCarbon(projectName: string, category: string, amountKg: number, creditsCost: number) {
    const list = this.getCertificates();
    const user = this.getUser();
    
    // Debit user points
    user.points = Math.max(0, user.points - creditsCost);
    this.updateUser(user);

    const certificateHash = 'EP-' + Array.from({length: 6}, () => Math.floor(Math.random()*16).toString(16).toUpperCase()).join('');
    const id = 'CERT-EP-' + Math.floor(100000 + Math.random() * 900000);

    const newCert = {
      id,
      user_id: user.id,
      recipient_name: user.full_name,
      project_name: projectName,
      project_category: category,
      amount_kg: amountKg,
      credits_spent: creditsCost,
      certificate_hash: certificateHash,
      created_at: new Date().toISOString()
    };

    list.unshift(newCert);
    this.setStorage('certificates', list);

    // Add notification
    this.addNotification(
      'Carbon Certificate Issued!',
      `You retired ${amountKg} kg CO₂ via the "${projectName}" project. Certificate ${id} is now registered.`,
      'achievement'
    );

    // Post to community feed automatically to show user engagement
    this.addPost(`Just offset ${amountKg} kg of my carbon footprint by funding the "${projectName}" project! Proud to receive my official EcoPulse Certificate. 🌳💚 Certificate ID: ${id}`);

    return newCert;
  }
}

export const mockDB = new MockDB();
