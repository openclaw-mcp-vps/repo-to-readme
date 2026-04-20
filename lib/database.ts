import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

import type { RepositoryAnalysis } from "@/lib/github";

export interface JobPayment {
  eventName: string;
  orderId: string;
  paidAt: string;
}

export interface JobRecord {
  id: string;
  githubUrl: string;
  owner: string;
  repo: string;
  fullName: string;
  checkoutUrl: string;
  paid: boolean;
  status: "created" | "analyzed" | "paid" | "completed";
  analysis?: RepositoryAnalysis;
  readme?: string;
  payment?: JobPayment;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseShape {
  jobs: JobRecord[];
  webhookEvents: Array<{
    receivedAt: string;
    eventName: string;
    orderId: string;
    jobId: string | null;
    payload: unknown;
  }>;
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "jobs.json");

let writeLock: Promise<unknown> = Promise.resolve();

async function ensureDb() {
  await fs.mkdir(DB_DIR, { recursive: true });

  try {
    await fs.access(DB_FILE);
  } catch {
    const initial: DatabaseShape = { jobs: [], webhookEvents: [] };
    await fs.writeFile(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

async function readDb(): Promise<DatabaseShape> {
  await ensureDb();
  const raw = await fs.readFile(DB_FILE, "utf8");

  try {
    const parsed = JSON.parse(raw) as DatabaseShape;
    if (!parsed.jobs || !parsed.webhookEvents) {
      return { jobs: [], webhookEvents: [] };
    }
    return parsed;
  } catch {
    return { jobs: [], webhookEvents: [] };
  }
}

async function writeDb(data: DatabaseShape) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf8");
}

async function withWriteLock<T>(fn: () => Promise<T>) {
  const next = writeLock.then(fn, fn);
  writeLock = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export async function createJob(input: {
  githubUrl: string;
  owner: string;
  repo: string;
  fullName: string;
  checkoutUrl: string;
  analysis: RepositoryAnalysis;
}): Promise<JobRecord> {
  return withWriteLock(async () => {
    const db = await readDb();
    const now = new Date().toISOString();

    const job: JobRecord = {
      id: randomUUID(),
      githubUrl: input.githubUrl,
      owner: input.owner,
      repo: input.repo,
      fullName: input.fullName,
      checkoutUrl: input.checkoutUrl,
      paid: false,
      status: "analyzed",
      analysis: input.analysis,
      createdAt: now,
      updatedAt: now
    };

    db.jobs.push(job);
    await writeDb(db);
    return job;
  });
}

export async function getJobById(id: string): Promise<JobRecord | null> {
  const db = await readDb();
  return db.jobs.find((job) => job.id === id) ?? null;
}

export async function updateJob(
  id: string,
  updates: Partial<Omit<JobRecord, "id" | "createdAt">>
): Promise<JobRecord | null> {
  return withWriteLock(async () => {
    const db = await readDb();
    const jobIndex = db.jobs.findIndex((job) => job.id === id);

    if (jobIndex === -1) {
      return null;
    }

    const updated: JobRecord = {
      ...db.jobs[jobIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    db.jobs[jobIndex] = updated;
    await writeDb(db);

    return updated;
  });
}

export async function markJobPaid(input: {
  jobId: string;
  eventName: string;
  orderId: string;
}): Promise<JobRecord | null> {
  return withWriteLock(async () => {
    const db = await readDb();
    const jobIndex = db.jobs.findIndex((job) => job.id === input.jobId);

    if (jobIndex === -1) {
      return null;
    }

    const updatedJob: JobRecord = {
      ...db.jobs[jobIndex],
      paid: true,
      status: db.jobs[jobIndex].readme ? "completed" : "paid",
      payment: {
        eventName: input.eventName,
        orderId: input.orderId,
        paidAt: new Date().toISOString()
      },
      updatedAt: new Date().toISOString()
    };

    db.jobs[jobIndex] = updatedJob;
    await writeDb(db);
    return updatedJob;
  });
}

export async function appendWebhookEvent(input: {
  eventName: string;
  orderId: string;
  jobId: string | null;
  payload: unknown;
}) {
  return withWriteLock(async () => {
    const db = await readDb();
    db.webhookEvents.push({
      receivedAt: new Date().toISOString(),
      eventName: input.eventName,
      orderId: input.orderId,
      jobId: input.jobId,
      payload: input.payload
    });

    if (db.webhookEvents.length > 250) {
      db.webhookEvents = db.webhookEvents.slice(-250);
    }

    await writeDb(db);
  });
}
