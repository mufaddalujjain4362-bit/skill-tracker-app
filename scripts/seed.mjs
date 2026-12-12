import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI not found. Run: node --env-file=.env.local scripts/seed.mjs");
  process.exit(1);
}

const DEMO_DOMAIN = "demo.skilltracker.dev";
const DEMO_PASSWORD = "Demo@1234";
const CLEAN_ONLY = process.argv.includes("--clean");

const { Schema } = mongoose;
const oid = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });

const User = mongoose.model(
  "User",
  new Schema(
    { name: String, email: String, passwordHash: String, xp: Number, streak: Number, lastActiveDate: Date },
    { timestamps: true }
  )
);
const Skill = mongoose.model(
  "Skill",
  new Schema(
    { user: oid("User"), name: String, category: String, levelLabel: String, level: Number, targetLevel: Number },
    { timestamps: true }
  )
);
const Task = mongoose.model(
  "Task",
  new Schema(
    {
      user: oid("User"), skill: oid("Skill"), title: String, status: String,
      xpReward: Number, progressGain: Number, dueDate: Date, completedAt: Date,
    },
    { timestamps: true }
  )
);
const Evidence = mongoose.model(
  "Evidence",
  new Schema(
    { user: oid("User"), skill: oid("Skill"), type: String, title: String, url: String, issuedBy: String, date: Date },
    { timestamps: true }
  )
);
const Activity = mongoose.model(
  "Activity",
  new Schema({
    user: oid("User"), message: String, xpDelta: Number,
    createdAt: { type: Date, default: Date.now },
  })
);

const POOLS = {
  "React.js": ["Build reusable card component", "Finish hooks & state module", "Implement drag-and-drop state", "Refine skill card responsive grid", "Add form validation"],
  "Next.js": ["Configure protected routes", "Build API route handlers", "Set up App Router layouts", "Add loading and error states", "Deploy preview to Vercel"],
  TypeScript: ["Type the API responses", "Add generics to a helper", "Fix strict-mode errors", "Create shared model types", "Write utility types"],
  MongoDB: ["Write Mongoose schemas", "Connect Atlas cluster & seed data", "Add indexes for queries", "Build an aggregation pipeline", "Model one-to-many references"],
  "Node.js": ["Build login API & validation", "Hash passwords with bcrypt", "Add auth middleware", "Handle errors centrally", "Write REST endpoints"],
  SQL: ["Design normalized tables", "Practice JOIN queries", "Write GROUP BY reports", "Create views and indexes", "Solve 10 query problems"],
  Python: ["Solve 5 practice problems", "Build a CLI to-do app", "Parse a CSV with pandas", "Write unit tests", "Automate a file renamer"],
  "Tailwind CSS": ["Refine responsive grid", "Build a dark-mode toggle", "Style a pricing card", "Create a navbar", "Polish form inputs"],
  "HTML & CSS": ["Build a landing page layout", "Practice flexbox and grid", "Make a responsive navbar", "Style a contact form", "Clone a simple website"],
};

const titleFor = (skill, idx) => {
  const pool = POOLS[skill] ?? ["Practice session"];
  const base = pool[idx % pool.length];
  const round = Math.floor(idx / pool.length);
  return round === 0 ? base : `${base} (part ${round + 1})`;
};

const REWARDS = [30, 20, 50, 30, 10, 30, 20, 50];

const STUDENTS = [
  {
    name: "Aarav Verma", streak: 15, done: 24,
    skills: [["Next.js", "Advanced", 82], ["React.js", "Advanced", 76], ["TypeScript", "Intermediate", 58]],
    evidence: [
      ["Next.js", "course", "App Router & Server Actions Basics", "Udemy", "https://www.udemy.com"],
      ["React.js", "project", "Kanban Board Drag-and-Drop UI", "GitHub", "https://github.com"],
      ["TypeScript", "certificate", "TypeScript Fundamentals", "Coursera", "https://www.coursera.org"],
    ],
  },
  {
    name: "Meera Joshi", streak: 14, done: 21,
    skills: [["MongoDB", "Advanced", 78], ["Node.js", "Intermediate", 66], ["SQL", "Intermediate", 52]],
    evidence: [
      ["MongoDB", "certificate", "MongoDB CRUD & Schema Modeling", "MongoDB University", "https://learn.mongodb.com"],
      ["Node.js", "project", "REST API & Auth Middleware", "GitHub", "https://github.com"],
    ],
  },
  {
    name: "Kabir Patel", streak: 9, done: 17,
    skills: [["Node.js", "Intermediate", 64], ["Python", "Intermediate", 55]],
    evidence: [
      ["Node.js", "course", "Node.js Essentials", "NPTEL", "https://nptel.ac.in"],
      ["Python", "certificate", "Python for Everybody", "Coursera", "https://www.coursera.org"],
    ],
  },
  {
    name: "Riya Deshmukh", streak: 7, done: 14,
    skills: [["HTML & CSS", "Advanced", 80], ["Tailwind CSS", "Intermediate", 70], ["React.js", "Beginner", 35]],
    evidence: [
      ["Tailwind CSS", "project", "Responsive Portfolio Website", "GitHub", "https://github.com"],
      ["HTML & CSS", "certificate", "Responsive Web Design", "freeCodeCamp", "https://www.freecodecamp.org"],
    ],
  },
  {
    name: "Ananya Singh", streak: 4, done: 11,
    skills: [["Python", "Intermediate", 60], ["SQL", "Beginner", 40]],
    evidence: [["Python", "course", "Python Programming Basics", "NPTEL", "https://nptel.ac.in"]],
  },
];

const now = new Date();
function daysAgo(n, hour) {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  d.setHours(hour, (n * 7) % 60, 0, 0);
  return d > now ? new Date(now.getTime() - 60000) : d;
}

async function clean() {
  const demoUsers = await User.find({ email: new RegExp(`@${DEMO_DOMAIN.replace(/\./g, "\\.")}$`) }).select("_id");
  const ids = demoUsers.map((u) => u._id);
  if (!ids.length) return 0;
  await Promise.all([
    Task.deleteMany({ user: { $in: ids } }),
    Evidence.deleteMany({ user: { $in: ids } }),
    Activity.deleteMany({ user: { $in: ids } }),
    Skill.deleteMany({ user: { $in: ids } }),
  ]);
  await User.deleteMany({ _id: { $in: ids } });
  return ids.length;
}

async function main() {
  await mongoose.connect(uri);

  const removed = await clean();
  if (removed) console.log(`Removed ${removed} existing demo account(s).`);
  if (CLEAN_ONLY) {
    console.log("Demo data cleaned.");
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const s of STUDENTS) {
    const email = `${s.name.split(" ")[0].toLowerCase()}@${DEMO_DOMAIN}`;
    const user = await User.create({ name: s.name, email, passwordHash, xp: 0, streak: s.streak, lastActiveDate: now });

    const skillDocs = {};
    for (const [name, levelLabel, level] of s.skills) {
      skillDocs[name] = await Skill.create({
        user: user._id, name, category: "General", levelLabel, level, targetLevel: 100,
      });
    }

    const counters = {};
    const nextTitle = (skill) => {
      counters[skill] = (counters[skill] ?? -1) + 1;
      return titleFor(skill, counters[skill]);
    };

    const tasks = [];
    const activities = [];
    let xp = 0;

    for (let i = 0; i < s.done; i++) {
      const skillName = s.skills[i % s.skills.length][0];
      const xpReward = REWARDS[i % REWARDS.length];
      const completedAt = daysAgo(i % 7, 10 + (i % 9));
      const title = nextTitle(skillName);
      xp += xpReward;
      tasks.push({
        user: user._id, skill: skillDocs[skillName]._id, title, status: "done",
        xpReward, progressGain: 0, completedAt,
        dueDate: completedAt,
      });
      activities.push({
        user: user._id, message: `Completed "${title}" (+${xpReward} XP, ${skillName})`,
        xpDelta: xpReward, createdAt: completedAt,
      });
    }

    ["todo", "todo", "in-progress"].forEach((status, k) => {
      const skillName = s.skills[k % s.skills.length][0];
      const due = new Date(now);
      due.setDate(due.getDate() + k + 1);
      tasks.push({
        user: user._id, skill: skillDocs[skillName]._id, title: nextTitle(skillName),
        status, xpReward: REWARDS[(k + 2) % REWARDS.length], progressGain: 0, dueDate: due,
      });
    });

    await Task.insertMany(tasks);
    await Activity.insertMany(activities.sort((a, b) => b.createdAt - a.createdAt).slice(0, 8));
    await Evidence.insertMany(
      s.evidence.map(([skillName, type, title, issuedBy, url], k) => ({
        user: user._id, skill: skillDocs[skillName]._id, type, title, issuedBy, url,
        date: daysAgo(3 + k * 5, 12),
      }))
    );

    await User.updateOne({ _id: user._id }, { xp });
    console.log(`Created ${s.name} (${email}): ${xp} XP, ${s.streak}-day streak`);
  }

  console.log(`\nDone. Demo accounts use the password: ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());