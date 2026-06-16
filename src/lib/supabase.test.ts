// Mock localStorage and window globally for Node test environment
const store: Record<string, string> = {};
const mockLocalStorage = {
  getItem: (key: string) => store[key] || null,
  setItem: (key: string, value: string) => { store[key] = value; },
  removeItem: (key: string) => { delete store[key]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); }
};

if (typeof global.window === 'undefined') {
  (global as any).window = { localStorage: mockLocalStorage };
  (global as any).localStorage = mockLocalStorage;
}

import { mockDB } from './supabase';

describe('EcoPulse Mock Database Tests', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
  });

  test('getUser returns valid user credentials', () => {
    const user = mockDB.getUser();
    expect(user).toBeDefined();
    expect(user.email).toBe('eco.champion@ecopulse.ai');
    expect(user.points).toBe(450); // Default points
    expect(user.streak).toBe(5);
    expect(user.badges).toContain('leaf-pioneer');
  });

  test('getCarbonData returns records history', () => {
    const carbonList = mockDB.getCarbonData();
    expect(Array.isArray(carbonList)).toBe(true);
    expect(carbonList.length).toBeGreaterThan(0);
    expect(carbonList[0]).toHaveProperty('footprint_score');
  });

  test('getChallenges returns active default tasks', () => {
    const challenges = mockDB.getChallenges();
    expect(challenges.length).toBeGreaterThan(0);
    expect(challenges[0]).toHaveProperty('points');
  });

  test('completeChallenge updates points and streaks', () => {
    const challenges = mockDB.getChallenges();
    const targetChallenge = challenges.find(c => !c.completed);
    
    if (targetChallenge) {
      const initialUser = mockDB.getUser();
      mockDB.completeChallenge(targetChallenge.id);
      
      const updatedUser = mockDB.getUser();
      expect(updatedUser.points).toBe(initialUser.points + targetChallenge.points);
      expect(updatedUser.streak).toBe(initialUser.streak + 1);
    }
  });

  test('retireCarbon issues certificate and debits credits', () => {
    const initialUser = mockDB.getUser();
    initialUser.points = 1000;
    mockDB.updateUser(initialUser);

    const amountKg = 100;
    const creditsCost = 500;
    const cert = mockDB.retireCarbon(
      'Test Reforestation Project',
      'Forestry',
      amountKg,
      creditsCost
    );

    expect(cert).toBeDefined();
    expect(cert.project_name).toBe('Test Reforestation Project');
    expect(cert.amount_kg).toBe(amountKg);
    expect(cert.credits_spent).toBe(creditsCost);
    expect(cert.id).toMatch(/^CERT-EP-/);

    const updatedUser = mockDB.getUser();
    expect(updatedUser.points).toBe(500); // 1000 - 500
  });
});
