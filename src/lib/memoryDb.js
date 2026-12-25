import bcrypt from "bcryptjs";
import { seedDemoDataForUser } from "@/lib/demoSeed";

const DEMO_USER_EMAIL = "arjun.mehta@surescore.in";
// Pre-computed bcrypt hash for "Demo@1234" so initialization stays fast and never stores plain text
const DEMO_PASSWORD_HASH = bcrypt.hashSync("Demo@1234", 10);

let idCounter = 1;
function nextId(prefix = "ss") {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

function clone(val) {
  if (val instanceof Date) return new Date(val.getTime());
  if (Array.isArray(val)) return val.map(clone);
  if (val && typeof val === "object") {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = clone(v);
    }
    return out;
  }
  return val;
}

function matchesCondition(value, condition) {
  if (condition && typeof condition === "object" && !(condition instanceof Date)) {
    if ("in" in condition) return condition.in.includes(value);
    if ("gte" in condition) {
      const a = value instanceof Date ? value.getTime() : new Date(value).getTime();
      const b = condition.gte instanceof Date ? condition.gte.getTime() : new Date(condition.gte).getTime();
      if (Number.isNaN(a) || Number.isNaN(b)) return value >= condition.gte;
      return a >= b;
    }
    if ("lte" in condition) {
      const a = value instanceof Date ? value.getTime() : new Date(value).getTime();
      const b = condition.lte instanceof Date ? condition.lte.getTime() : new Date(condition.lte).getTime();
      if (Number.isNaN(a) || Number.isNaN(b)) return value <= condition.lte;
      return a <= b;
    }
    if ("contains" in condition) {
      return String(value || "").includes(String(condition.contains));
    }
  }
  return value === condition;
}

function matchesWhere(row, where = {}) {
  if (!where) return true;
  for (const [k, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (!matchesCondition(row[k], cond)) return false;
  }
  return true;
}

function compareValues(a, b) {
  const va = a instanceof Date ? a.getTime() : a;
  const vb = b instanceof Date ? b.getTime() : b;
  if (va === vb) return 0;
  if (va === null || va === undefined) return 1;
  if (vb === null || vb === undefined) return -1;
  return va < vb ? -1 : 1;
}

function applyOrderBy(rows, orderBy) {
  if (!orderBy) return rows;
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const spec of specs) {
      const [[field, dir]] = Object.entries(spec);
      const cmp = compareValues(a[field], b[field]);
      if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
    }
    return 0;
  });
}

function applySelect(row, select) {
  if (!row || !select) return row;
  const out = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = clone(row[k]);
  }
  return out;
}

function createState() {
  return {
    users: [],
    userProfiles: [],
    creditAccounts: [],
    payments: [],
    creditEnquiries: [],
    creditHistory: [],
    recommendations: [],
    activityLogs: [],
    creditDocuments: [],
  };
}

const globalForStore = globalThis;
if (!globalForStore.__surescoreMemoryState) {
  globalForStore.__surescoreMemoryState = createState();
}

function getState() {
  return globalForStore.__surescoreMemoryState;
}

function makeTable(tableName, defaultsFn) {
  return {
    async count({ where } = {}) {
      await ensureDemoSeeded();
      return getState()[tableName].filter((r) => matchesWhere(r, where)).length;
    },

    async findMany({ where, orderBy, take, select } = {}) {
      await ensureDemoSeeded();
      let rows = getState()[tableName].filter((r) => matchesWhere(r, where));
      rows = applyOrderBy(rows, orderBy);
      if (typeof take === "number") rows = rows.slice(0, take);
      return rows.map((r) => (select ? applySelect(r, select) : clone(r)));
    },

    async findFirst({ where, orderBy, include, select } = {}) {
      await ensureDemoSeeded();
      let rows = getState()[tableName].filter((r) => matchesWhere(r, where));
      rows = applyOrderBy(rows, orderBy);
      const row = rows[0];
      if (!row) return null;
      const result = select ? applySelect(row, select) : clone(row);
      if (include && tableName === "creditAccounts" && include.payments) {
        const paySpec = include.payments === true ? {} : include.payments;
        let pays = getState().payments.filter((p) => p.accountId === row.id);
        pays = applyOrderBy(pays, paySpec.orderBy);
        if (typeof paySpec.take === "number") pays = pays.slice(0, paySpec.take);
        result.payments = pays.map(clone);
      }
      return result;
    },

    async findUnique({ where, include, select } = {}) {
      await ensureDemoSeeded();
      const rows = getState()[tableName];
      let row = null;
      if (where?.userId_ruleKey && tableName === "recommendations") {
        const { userId, ruleKey } = where.userId_ruleKey;
        row = rows.find((r) => r.userId === userId && r.ruleKey === ruleKey) || null;
      } else {
        row = rows.find((r) => matchesWhere(r, where)) || null;
      }
      if (!row) return null;
      const result = select ? applySelect(row, select) : clone(row);
      if (include && tableName === "users" && include.profile) {
        const prof = getState().userProfiles.find((p) => p.userId === row.id) || null;
        result.profile = prof ? clone(prof) : null;
      }
      if (select && tableName === "users" && select.profile) {
        const prof = getState().userProfiles.find((p) => p.userId === row.id) || null;
        result.profile = prof ? clone(prof) : null;
      }
      return result;
    },

    async create({ data, select } = {}) {
      await ensureDemoSeeded();
      const row = {
        ...defaultsFn(),
        ...clone(data),
      };
      if (tableName === "users" && row.profile?.create) {
        const profData = row.profile.create;
        delete row.profile;
        getState().users.push(row);
        getState().userProfiles.push({
          id: nextId("prof"),
          userId: row.id,
          phone: null,
          city: null,
          panMasked: null,
          monthlyIncome: 85000,
          theme: "dark",
          creditGoalScore: 780,
          notificationsEnabled: true,
          demoPopulated: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...clone(profData),
        });
        return select ? applySelect(row, select) : clone(row);
      }
      getState()[tableName].push(row);
      return select ? applySelect(row, select) : clone(row);
    },

    async createMany({ data = [] } = {}) {
      await ensureDemoSeeded();
      const table = getState()[tableName];
      for (const item of data) {
        table.push({
          ...defaultsFn(),
          ...clone(item),
        });
      }
      return { count: data.length };
    },

    async update({ where, data } = {}) {
      await ensureDemoSeeded();
      const rows = getState()[tableName];
      const idx = rows.findIndex((r) => matchesWhere(r, where));
      if (idx === -1) throw new Error(`Record not found in ${tableName}`);
      rows[idx] = {
        ...rows[idx],
        ...clone(data),
        ...(rows[idx].updatedAt !== undefined ? { updatedAt: new Date() } : {}),
      };
      return clone(rows[idx]);
    },

    async upsert({ where, update, create } = {}) {
      await ensureDemoSeeded();
      const rows = getState()[tableName];
      let idx = -1;
      if (where?.userId_ruleKey && tableName === "recommendations") {
        const { userId, ruleKey } = where.userId_ruleKey;
        idx = rows.findIndex((r) => r.userId === userId && r.ruleKey === ruleKey);
      } else {
        idx = rows.findIndex((r) => matchesWhere(r, where));
      }
      if (idx !== -1) {
        rows[idx] = {
          ...rows[idx],
          ...clone(update),
          ...(rows[idx].updatedAt !== undefined ? { updatedAt: new Date() } : {}),
        };
        return clone(rows[idx]);
      }
      const created = {
        ...defaultsFn(),
        ...clone(create),
      };
      rows.push(created);
      return clone(created);
    },

    async delete({ where } = {}) {
      await ensureDemoSeeded();
      const rows = getState()[tableName];
      const idx = rows.findIndex((r) => matchesWhere(r, where));
      if (idx === -1) throw new Error(`Record not found in ${tableName}`);
      const [removed] = rows.splice(idx, 1);
      // Mirror Prisma onDelete: SetNull for Account -> Payment
      if (tableName === "creditAccounts") {
        for (const p of getState().payments) {
          if (p.accountId === removed.id) p.accountId = null;
        }
      }
      return clone(removed);
    },
  };
}

const memoryDb = {
  user: makeTable("users", () => ({
    id: nextId("usr"),
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  userProfile: makeTable("userProfiles", () => ({
    id: nextId("prof"),
    phone: null,
    city: null,
    panMasked: null,
    monthlyIncome: 85000,
    theme: "dark",
    creditGoalScore: 780,
    notificationsEnabled: true,
    demoPopulated: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  creditAccount: makeTable("creditAccounts", () => ({
    id: nextId("acc"),
    accountNumberLast4: null,
    creditLimit: null,
    currentBalance: 0,
    originalAmount: null,
    emiAmount: null,
    interestRate: null,
    tenureMonths: null,
    dueDay: null,
    status: "ACTIVE",
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  payment: makeTable("payments", () => ({
    id: nextId("pay"),
    accountId: null,
    paidDate: null,
    status: "UPCOMING",
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  creditEnquiry: makeTable("creditEnquiries", () => ({
    id: nextId("enq"),
    amountRequested: null,
    status: "HARD",
    notes: null,
    createdAt: new Date(),
  })),
  creditHistory: makeTable("creditHistory", () => ({
    id: nextId("hist"),
    eventTitle: null,
    eventDelta: null,
    recordedAt: new Date(),
  })),
  recommendation: makeTable("recommendations", () => ({
    id: nextId("rec"),
    targetMetric: null,
    status: "PENDING",
    completedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })),
  activityLog: makeTable("activityLogs", () => ({
    id: nextId("act"),
    meta: null,
    createdAt: new Date(),
  })),
  creditDocument: makeTable("creditDocuments", () => ({
    id: nextId("doc"),
    summary: null,
    isDemo: false,
    storedPath: null,
    uploadedAt: new Date(),
  })),
};

let isSeedingInternally = false;

async function ensureDemoSeeded() {
  if (isSeedingInternally || globalForStore.__surescoreDemoReady) return;
  if (globalForStore.__surescoreDemoSeedingPromise) {
    return globalForStore.__surescoreDemoSeedingPromise;
  }

  globalForStore.__surescoreDemoSeedingPromise = (async () => {
    isSeedingInternally = true;
    try {
      const state = getState();
      let user = state.users.find((u) => u.email === DEMO_USER_EMAIL);
      if (!user) {
        user = {
          id: "demo_user_arjun",
          fullName: "Arjun Mehta",
          email: DEMO_USER_EMAIL,
          passwordHash: DEMO_PASSWORD_HASH,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        state.users.push(user);
      }
      await seedDemoDataForUser(memoryDb, user.id);
      globalForStore.__surescoreDemoReady = true;
    } finally {
      isSeedingInternally = false;
      globalForStore.__surescoreDemoSeedingPromise = null;
    }
  })();

  return globalForStore.__surescoreDemoSeedingPromise;
}

export default memoryDb;
