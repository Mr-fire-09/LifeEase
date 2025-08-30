import {
  users,
  tasks,
  habits,
  habitLogs,
  wellnessLogs,
  achievements,
  userAchievements,
  activityLogs,
  type User,
  type UpsertUser,
  type Task,
  type InsertTask,
  type Habit,
  type InsertHabit,
  type HabitLog,
  type InsertHabitLog,
  type WellnessLog,
  type InsertWellnessLog,
  type Achievement,
  type UserAchievement,
  type ActivityLog,
  type InsertActivityLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Task operations
  getTasks(userId: string): Promise<Task[]>;
  getTask(id: string, userId: string): Promise<Task | undefined>;
  createTask(task: InsertTask, userId: string): Promise<Task>;
  updateTask(id: string, task: Partial<InsertTask>, userId: string): Promise<Task>;
  deleteTask(id: string, userId: string): Promise<void>;
  getTaskStats(userId: string): Promise<{
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
  }>;
  
  // Habit operations
  getHabits(userId: string): Promise<Habit[]>;
  getHabit(id: string, userId: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit, userId: string): Promise<Habit>;
  updateHabit(id: string, habit: Partial<InsertHabit>, userId: string): Promise<Habit>;
  deleteHabit(id: string, userId: string): Promise<void>;
  
  // Habit log operations
  getHabitLogs(userId: string, date?: string): Promise<HabitLog[]>;
  getHabitLog(habitId: string, userId: string, date: string): Promise<HabitLog | undefined>;
  createHabitLog(log: InsertHabitLog, userId: string): Promise<HabitLog>;
  updateHabitLog(habitId: string, userId: string, date: string, value: number): Promise<HabitLog>;
  getHabitStreak(habitId: string, userId: string): Promise<number>;
  
  // Wellness operations
  getWellnessLog(userId: string, date: string): Promise<WellnessLog | undefined>;
  createWellnessLog(log: InsertWellnessLog, userId: string): Promise<WellnessLog>;
  updateWellnessLog(userId: string, date: string, log: Partial<InsertWellnessLog>): Promise<WellnessLog>;
  getWellnessStats(userId: string, days: number): Promise<WellnessLog[]>;
  
  // Achievement operations
  getAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  unlockAchievement(userId: string, achievementId: string): Promise<UserAchievement>;
  
  // Activity operations
  getRecentActivity(userId: string, limit: number): Promise<ActivityLog[]>;
  createActivityLog(log: InsertActivityLog, userId: string): Promise<ActivityLog>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
  
  // Task operations
  async getTasks(userId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, userId))
      .orderBy(desc(tasks.createdAt));
  }
  
  async getTask(id: string, userId: string): Promise<Task | undefined> {
    const [task] = await db
      .select()
      .from(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
    return task;
  }
  
  async createTask(task: InsertTask, userId: string): Promise<Task> {
    const [newTask] = await db
      .insert(tasks)
      .values({ ...task, userId })
      .returning();
    
    // Log activity
    await this.createActivityLog({
      type: 'task_created',
      description: `Created task "${task.title}"`,
      relatedId: newTask.id,
    }, userId);
    
    return newTask;
  }
  
  async updateTask(id: string, task: Partial<InsertTask>, userId: string): Promise<Task> {
    const [updatedTask] = await db
      .update(tasks)
      .set({ ...task, updatedAt: new Date() })
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();
    
    // Log activity if task was completed
    if (task.completed === true) {
      await this.createActivityLog({
        type: 'task_completed',
        description: `Completed task "${updatedTask.title}"`,
        relatedId: id,
      }, userId);
    }
    
    return updatedTask;
  }
  
  async deleteTask(id: string, userId: string): Promise<void> {
    await db
      .delete(tasks)
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)));
  }
  
  async getTaskStats(userId: string): Promise<{
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
  }> {
    const userTasks = await this.getTasks(userId);
    const now = new Date();
    
    return {
      totalTasks: userTasks.length,
      completedTasks: userTasks.filter(t => t.completed).length,
      pendingTasks: userTasks.filter(t => !t.completed).length,
      overdueTasks: userTasks.filter(t => 
        !t.completed && t.dueDate && new Date(t.dueDate) < now
      ).length,
    };
  }
  
  // Habit operations
  async getHabits(userId: string): Promise<Habit[]> {
    return await db
      .select()
      .from(habits)
      .where(eq(habits.userId, userId))
      .orderBy(desc(habits.createdAt));
  }
  
  async getHabit(id: string, userId: string): Promise<Habit | undefined> {
    const [habit] = await db
      .select()
      .from(habits)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)));
    return habit;
  }
  
  async createHabit(habit: InsertHabit, userId: string): Promise<Habit> {
    const [newHabit] = await db
      .insert(habits)
      .values({ ...habit, userId })
      .returning();
    
    await this.createActivityLog({
      type: 'habit_created',
      description: `Created habit "${habit.name}"`,
      relatedId: newHabit.id,
    }, userId);
    
    return newHabit;
  }
  
  async updateHabit(id: string, habit: Partial<InsertHabit>, userId: string): Promise<Habit> {
    const [updatedHabit] = await db
      .update(habits)
      .set({ ...habit, updatedAt: new Date() })
      .where(and(eq(habits.id, id), eq(habits.userId, userId)))
      .returning();
    return updatedHabit;
  }
  
  async deleteHabit(id: string, userId: string): Promise<void> {
    await db
      .delete(habits)
      .where(and(eq(habits.id, id), eq(habits.userId, userId)));
  }
  
  // Habit log operations
  async getHabitLogs(userId: string, date?: string): Promise<HabitLog[]> {
    const query = db
      .select()
      .from(habitLogs)
      .where(eq(habitLogs.userId, userId));
    
    if (date) {
      return await db
        .select()
        .from(habitLogs)
        .where(and(eq(habitLogs.userId, userId), eq(habitLogs.date, date)))
        .orderBy(desc(habitLogs.date));
    }
    
    return await query.orderBy(desc(habitLogs.date));
  }
  
  async getHabitLog(habitId: string, userId: string, date: string): Promise<HabitLog | undefined> {
    const [log] = await db
      .select()
      .from(habitLogs)
      .where(and(
        eq(habitLogs.habitId, habitId),
        eq(habitLogs.userId, userId),
        eq(habitLogs.date, date)
      ));
    return log;
  }
  
  async createHabitLog(log: InsertHabitLog, userId: string): Promise<HabitLog> {
    const [newLog] = await db
      .insert(habitLogs)
      .values({ ...log, userId })
      .returning();
    
    if (log.completed) {
      const habit = await this.getHabit(log.habitId, userId);
      if (habit) {
        await this.createActivityLog({
          type: 'habit_completed',
          description: `Completed habit "${habit.name}"`,
          relatedId: habit.id,
        }, userId);
      }
    }
    
    return newLog;
  }
  
  async updateHabitLog(habitId: string, userId: string, date: string, value: number): Promise<HabitLog> {
    const existing = await this.getHabitLog(habitId, userId, date);
    const habit = await this.getHabit(habitId, userId);
    
    if (!habit) {
      throw new Error('Habit not found');
    }
    
    const completed = value >= habit.targetValue;
    
    if (existing) {
      const [updatedLog] = await db
        .update(habitLogs)
        .set({ value, completed })
        .where(and(
          eq(habitLogs.habitId, habitId),
          eq(habitLogs.userId, userId),
          eq(habitLogs.date, date)
        ))
        .returning();
      return updatedLog;
    } else {
      return await this.createHabitLog({
        habitId,
        date,
        value,
        completed,
      }, userId);
    }
  }
  
  async getHabitStreak(habitId: string, userId: string): Promise<number> {
    const logs = await db
      .select()
      .from(habitLogs)
      .where(and(
        eq(habitLogs.habitId, habitId),
        eq(habitLogs.userId, userId),
        eq(habitLogs.completed, true)
      ))
      .orderBy(desc(habitLogs.date));
    
    if (logs.length === 0) return 0;
    
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < logs.length; i++) {
      const logDate = new Date(logs[i].date);
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - i);
      
      if (logDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }
  
  // Wellness operations
  async getWellnessLog(userId: string, date: string): Promise<WellnessLog | undefined> {
    const [log] = await db
      .select()
      .from(wellnessLogs)
      .where(and(eq(wellnessLogs.userId, userId), eq(wellnessLogs.date, date)));
    return log;
  }
  
  async createWellnessLog(log: InsertWellnessLog, userId: string): Promise<WellnessLog> {
    const [newLog] = await db
      .insert(wellnessLogs)
      .values({ ...log, userId })
      .returning();
    return newLog;
  }
  
  async updateWellnessLog(userId: string, date: string, log: Partial<InsertWellnessLog>): Promise<WellnessLog> {
    const existing = await this.getWellnessLog(userId, date);
    
    if (existing) {
      const [updatedLog] = await db
        .update(wellnessLogs)
        .set({ ...log, updatedAt: new Date() })
        .where(and(eq(wellnessLogs.userId, userId), eq(wellnessLogs.date, date)))
        .returning();
      return updatedLog;
    } else {
      return await this.createWellnessLog({ ...log, date }, userId);
    }
  }
  
  async getWellnessStats(userId: string, days: number): Promise<WellnessLog[]> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);
    
    return await db
      .select()
      .from(wellnessLogs)
      .where(and(
        eq(wellnessLogs.userId, userId),
        gte(wellnessLogs.date, startDate.toISOString().split('T')[0]),
        lte(wellnessLogs.date, endDate.toISOString().split('T')[0])
      ))
      .orderBy(desc(wellnessLogs.date));
  }
  
  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }
  
  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return await db
      .select()
      .from(userAchievements)
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.unlockedAt));
  }
  
  async unlockAchievement(userId: string, achievementId: string): Promise<UserAchievement> {
    const [userAchievement] = await db
      .insert(userAchievements)
      .values({ userId, achievementId })
      .returning();
    
    const achievement = await db
      .select()
      .from(achievements)
      .where(eq(achievements.id, achievementId));
    
    if (achievement[0]) {
      await this.createActivityLog({
        type: 'achievement_unlocked',
        description: `Unlocked achievement "${achievement[0].name}"`,
        relatedId: achievementId,
      }, userId);
    }
    
    return userAchievement;
  }
  
  // Activity operations
  async getRecentActivity(userId: string, limit: number = 10): Promise<ActivityLog[]> {
    return await db
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, userId))
      .orderBy(desc(activityLogs.createdAt))
      .limit(limit);
  }
  
  async createActivityLog(log: InsertActivityLog, userId: string): Promise<ActivityLog> {
    const [newLog] = await db
      .insert(activityLogs)
      .values({ ...log, userId })
      .returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();
