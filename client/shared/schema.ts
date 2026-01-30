import { pgTable, text, serial, integer, boolean, timestamp, decimal, json } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").default("USER"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  startDatetime: timestamp("start_datetime").notNull(),
  endDatetime: timestamp("end_datetime"),
  capacity: integer("capacity").default(100),
  price: decimal("price").default("0"),
  currency: text("currency").default("EUR"),
  tags: json("tags").$type<string[]>().default([]),
  status: text("status").default("DRAFT"), // DRAFT, PUBLISHED
  imageUrl: text("image_url"),
  creatorId: integer("creator_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  userId: integer("user_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// === RELATIONS ===

export const usersRelations = relations(users, ({ many }) => ({
  events: many(events),
  participations: many(participants),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  creator: one(users, {
    fields: [events.creatorId],
    references: [users.id],
  }),
  participants: many(participants),
}));

export const participantsRelations = relations(participants, ({ one }) => ({
  event: one(events, {
    fields: [participants.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [participants.userId],
    references: [users.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true, createdAt: true, creatorId: true });
export const insertParticipantSchema = createInsertSchema(participants).omit({ id: true, joinedAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type Participant = typeof participants.$inferSelect;

// Request/Response types matching the provided controller logic
export type LoginRequest = { email: string; password: string };
export type RegisterRequest = InsertUser;
export type AuthResponse = {
  message: string;
  user: User;
  accessToken?: string; // Kept for compatibility with provided frontend logic, even if using session cookies
};

export type EventResponse = Event & { 
  participantCount?: number;
  isOwner?: boolean;
  isJoined?: boolean;
  creator?: { fullName: string };
};

export type EventsListResponse = EventResponse[];

export type CreateEventRequest = InsertEvent;
export type UpdateEventRequest = Partial<InsertEvent>;

export type EventFilters = {
  search?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  date?: string;
};
