export interface FileNode {
  name: string;
  path: string;
  loc: number;
  language: 'typescript' | 'python' | 'go' | 'rust' | 'java' | 'csharp';
  type: 'service' | 'controller' | 'route' | 'model' | 'db' | 'event';
  vulnerabilities: number;
  cpuLoad: number; // mock baseline load
  memoryAlloc: number; // mock baseline memory
  complexity: 'low' | 'medium' | 'high';
  dependencies: string[];
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  handler: string;
  avgLatency: number; // ms
  requestsPerSec: number;
  bottleneck: boolean;
}

export interface DbTable {
  name: string;
  rows: number;
  indexes: string[];
  columns: { name: string; type: string; isKey: boolean }[];
  missingIndex: boolean;
  nPlusOneQuery?: string;
}

export interface SecurityVulnerability {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line: number;
  description: string;
  remediation: string;
}

export interface RefactoringSuggestion {
  id: string;
  type: 'dead_code' | 'circular_dependency' | 'tight_coupling' | 'duplicate_code' | 'code_smell';
  title: string;
  file: string;
  description: string;
  beforeCode: string;
  afterCode: string;
  impact: string;
}

export interface CodebaseSchema {
  id: string;
  name: string;
  version: string;
  mainLanguage: string;
  totalLoc: number;
  files: FileNode[];
  apis: ApiEndpoint[];
  tables: DbTable[];
  vulnerabilities: SecurityVulnerability[];
  refactorings: RefactoringSuggestion[];
  timeline: { version: string; date: string; changes: string[]; loc: number }[];
}

export const MOCK_CODEBASES: Record<string, CodebaseSchema> = {
  saas_platform: {
    id: 'saas_platform',
    name: 'SaaS Microservices Platform',
    version: 'v2.4.1',
    mainLanguage: 'TypeScript / Go',
    totalLoc: 84200,
    files: [
      { name: 'gateway.go', path: 'api-gateway/gateway.go', loc: 1450, language: 'go', type: 'service', vulnerabilities: 0, cpuLoad: 25, memoryAlloc: 450, complexity: 'high', dependencies: ['authService.ts', 'userService.ts'] },
      { name: 'authService.ts', path: 'services/auth/authService.ts', loc: 920, language: 'typescript', type: 'service', vulnerabilities: 1, cpuLoad: 18, memoryAlloc: 220, complexity: 'medium', dependencies: ['db.ts', 'redis.ts'] },
      { name: 'authController.ts', path: 'services/auth/authController.ts', loc: 450, language: 'typescript', type: 'controller', vulnerabilities: 0, cpuLoad: 8, memoryAlloc: 120, complexity: 'low', dependencies: ['authService.ts'] },
      { name: 'authRoutes.ts', path: 'services/auth/authRoutes.ts', loc: 250, language: 'typescript', type: 'route', vulnerabilities: 0, cpuLoad: 5, memoryAlloc: 80, complexity: 'low', dependencies: ['authController.ts'] },
      
      { name: 'userService.ts', path: 'services/user/userService.ts', loc: 1850, language: 'typescript', type: 'service', vulnerabilities: 1, cpuLoad: 35, memoryAlloc: 512, complexity: 'high', dependencies: ['db.ts', 'eventBus.ts'] },
      { name: 'userController.ts', path: 'services/user/userController.ts', loc: 680, language: 'typescript', type: 'controller', vulnerabilities: 0, cpuLoad: 12, memoryAlloc: 180, complexity: 'medium', dependencies: ['userService.ts'] },
      { name: 'userRoutes.ts', path: 'services/user/userRoutes.ts', loc: 320, language: 'typescript', type: 'route', vulnerabilities: 1, cpuLoad: 4, memoryAlloc: 90, complexity: 'low', dependencies: ['userController.ts'] },
      
      { name: 'billingService.ts', path: 'services/billing/billingService.ts', loc: 2100, language: 'typescript', type: 'service', vulnerabilities: 0, cpuLoad: 15, memoryAlloc: 380, complexity: 'high', dependencies: ['db.ts', 'stripe.ts', 'eventBus.ts'] },
      { name: 'stripe.ts', path: 'services/billing/stripe.ts', loc: 620, language: 'typescript', type: 'service', vulnerabilities: 0, cpuLoad: 10, memoryAlloc: 150, complexity: 'medium', dependencies: [] },
      
      { name: 'eventBus.ts', path: 'shared/eventBus.ts', loc: 800, language: 'typescript', type: 'event', vulnerabilities: 0, cpuLoad: 40, memoryAlloc: 640, complexity: 'high', dependencies: ['redis.ts'] },
      { name: 'db.ts', path: 'shared/db.ts', loc: 500, language: 'typescript', type: 'db', vulnerabilities: 0, cpuLoad: 20, memoryAlloc: 300, complexity: 'low', dependencies: [] },
      { name: 'redis.ts', path: 'shared/redis.ts', loc: 350, language: 'typescript', type: 'db', vulnerabilities: 0, cpuLoad: 15, memoryAlloc: 180, complexity: 'low', dependencies: [] },
    ],
    apis: [
      { method: 'POST', path: '/api/v1/auth/login', handler: 'authController.login', avgLatency: 45, requestsPerSec: 1250, bottleneck: false },
      { method: 'GET', path: '/api/v1/users/profile', handler: 'userController.getProfile', avgLatency: 125, requestsPerSec: 3400, bottleneck: false },
      { method: 'PUT', path: '/api/v1/users/profile', handler: 'userController.updateProfile', avgLatency: 280, requestsPerSec: 900, bottleneck: false },
      { method: 'GET', path: '/api/v1/billing/subscriptions', handler: 'billingService.getSubs', avgLatency: 850, requestsPerSec: 320, bottleneck: true },
      { method: 'POST', path: '/api/v1/billing/checkout', handler: 'billingService.createCheckout', avgLatency: 1250, requestsPerSec: 180, bottleneck: true },
    ],
    tables: [
      { 
        name: 'users', 
        rows: 245000, 
        indexes: ['id_pk', 'email_idx', 'created_at_idx'], 
        columns: [
          { name: 'id', type: 'UUID', isKey: true },
          { name: 'email', type: 'VARCHAR(255)', isKey: false },
          { name: 'password_hash', type: 'VARCHAR(255)', isKey: false },
          { name: 'name', type: 'VARCHAR(100)', isKey: false },
          { name: 'created_at', type: 'TIMESTAMP', isKey: false },
        ],
        missingIndex: false 
      },
      { 
        name: 'subscriptions', 
        rows: 18000, 
        indexes: ['id_pk', 'user_id_fk'], 
        columns: [
          { name: 'id', type: 'UUID', isKey: true },
          { name: 'user_id', type: 'UUID', isKey: false },
          { name: 'plan_id', type: 'VARCHAR(50)', isKey: false },
          { name: 'status', type: 'VARCHAR(20)', isKey: false },
          { name: 'expires_at', type: 'TIMESTAMP', isKey: false },
        ],
        missingIndex: true,
        nPlusOneQuery: 'SELECT * FROM subscriptions WHERE user_id = $1 (invoked inside loop for user stats)'
      },
      { 
        name: 'transactions', 
        rows: 45000, 
        indexes: ['id_pk'], 
        columns: [
          { name: 'id', type: 'UUID', isKey: true },
          { name: 'subscription_id', type: 'UUID', isKey: false },
          { name: 'amount', type: 'DECIMAL(10,2)', isKey: false },
          { name: 'status', type: 'VARCHAR(20)', isKey: false },
        ],
        missingIndex: true 
      }
    ],
    vulnerabilities: [
      {
        id: 'SEC-001',
        type: 'Weak Cryptography / Password Hashing',
        severity: 'high',
        file: 'services/auth/authService.ts',
        line: 45,
        description: 'Using crypto.createHash("md5") to store session states and password references.',
        remediation: 'Upgrade encryption schema to bcrypt or argon2id with high work factors.'
      },
      {
        id: 'SEC-002',
        type: 'Potential SQL Injection',
        severity: 'critical',
        file: 'services/user/userRoutes.ts',
        line: 112,
        description: 'Raw SQL template query constructed by string concatenation from request parameter: `SELECT * FROM users WHERE name LIKE \'%" + req.query.name + "%\'`',
        remediation: 'Implement parameterized SQL queries using Prisma inputs or knex bindings.'
      }
    ],
    refactorings: [
      {
        id: 'REF-001',
        type: 'circular_dependency',
        title: 'Break circular dependency between UserService and BillingService',
        file: 'services/user/userService.ts',
        description: 'UserService imports BillingService to verify checkout parameters, and BillingService imports UserService to create default user states during invoices.',
        beforeCode: `// userService.ts\nimport { billingService } from '../billing/billingService';\nexport class UserService {\n  verifyBilling(userId: string) {\n    return billingService.hasActiveSubscription(userId);\n  }\n}\n\n// billingService.ts\nimport { userService } from '../user/userService';\nexport class BillingService {\n  createInvoice(userId: string) {\n    const user = userService.getUser(userId);\n  }\n}`,
        afterCode: `// Event-driven decoupling via Shared EventBus\n// userService.ts\nimport { eventBus } from '../../shared/eventBus';\nexport class UserService {\n  triggerBillingCheck(userId: string) {\n    eventBus.emit('billing.verify', { userId });\n  }\n}\n\n// billingService.ts\nimport { eventBus } from '../../shared/eventBus';\nexport class BillingService {\n  constructor() {\n    eventBus.on('user.created', (user) => this.handleNewUser(user));\n  }\n}`,
        impact: 'Decoupled services, allowing billing service and user service to scale independently and eliminating bundler import cycles.'
      },
      {
        id: 'REF-002',
        type: 'code_smell',
        title: 'Extract inline validator logic into middleware',
        file: 'services/user/userController.ts',
        description: 'Controller contains multiple duplicate conditional checks for email, username structure and age validations.',
        beforeCode: `// userController.ts\nexport function createUser(req, res) {\n  if(!req.body.email || !req.body.email.includes('@')) {\n    return res.status(400).send('Invalid email');\n  }\n  if(req.body.username.length < 3) {\n    return res.status(400).send('Short username');\n  }\n  // logic...\n}`,
        afterCode: `// Use a standardized validation middleware (zod/joi)\nimport { createUserSchema } from './userSchemas';\n\nexport const validateUser = (req, res, next) => {\n  const parse = createUserSchema.safeParse(req.body);\n  if(!parse.success) return res.status(400).json(parse.error);\n  next();\n};`,
        impact: 'Reduces controller LOC by 45%, improves readability and enforces consistency.'
      }
    ],
    timeline: [
      { version: 'v1.0.0', date: 'Jan 2026', changes: ['Initial monolithic boilerplate', 'Added user table', 'Basic Express routes'], loc: 12500 },
      { version: 'v2.0.0', date: 'Mar 2026', changes: ['Decoupled auth and billing into services', 'Integrated redis cache', 'Added EventBus'], loc: 52000 },
      { version: 'v2.4.1', date: 'Jun 2026', changes: ['Added gateway API in Go', 'Migrated billing endpoints to Stripe webhooks', 'Added containerization config'], loc: 84200 },
    ]
  },
  ai_ecommerce: {
    id: 'ai_ecommerce',
    name: 'AI-Driven E-Commerce API',
    version: 'v4.1.0',
    mainLanguage: 'Python',
    totalLoc: 56900,
    files: [
      { name: 'main.py', path: 'app/main.py', loc: 600, language: 'python', type: 'service', vulnerabilities: 0, cpuLoad: 20, memoryAlloc: 350, complexity: 'low', dependencies: ['recommendation.py', 'orders.py'] },
      { name: 'recommendation.py', path: 'app/services/recommendation.py', loc: 2450, language: 'python', type: 'service', vulnerabilities: 0, cpuLoad: 85, memoryAlloc: 1800, complexity: 'high', dependencies: ['model.py', 'db.py'] },
      { name: 'model.py', path: 'app/ml/model.py', loc: 1100, language: 'python', type: 'service', vulnerabilities: 0, cpuLoad: 75, memoryAlloc: 2400, complexity: 'high', dependencies: [] },
      { name: 'orders.py', path: 'app/services/orders.py', loc: 1400, language: 'python', type: 'service', vulnerabilities: 1, cpuLoad: 15, memoryAlloc: 280, complexity: 'medium', dependencies: ['db.py', 'celery_tasks.py'] },
      { name: 'celery_tasks.py', path: 'app/workers/celery_tasks.py', loc: 850, language: 'python', type: 'event', vulnerabilities: 0, cpuLoad: 45, memoryAlloc: 600, complexity: 'medium', dependencies: ['db.py'] },
      { name: 'db.py', path: 'app/database/db.py', loc: 300, language: 'python', type: 'db', vulnerabilities: 0, cpuLoad: 5, memoryAlloc: 120, complexity: 'low', dependencies: [] }
    ],
    apis: [
      { method: 'GET', path: '/api/products/recommendations', handler: 'recommendation.get_recommendations', avgLatency: 420, requestsPerSec: 850, bottleneck: true },
      { method: 'POST', path: '/api/orders/checkout', handler: 'orders.checkout', avgLatency: 110, requestsPerSec: 480, bottleneck: false },
      { method: 'GET', path: '/api/products/search', handler: 'recommendation.search', avgLatency: 95, requestsPerSec: 2200, bottleneck: false },
    ],
    tables: [
      { name: 'products', rows: 45000, indexes: ['prod_id_pk', 'category_idx'], columns: [{ name: 'id', type: 'SERIAL', isKey: true }, { name: 'name', type: 'VARCHAR', isKey: false }, { name: 'embedding', type: 'VECTOR(1536)', isKey: false }], missingIndex: false },
      { name: 'orders', rows: 120000, indexes: ['ord_id_pk'], columns: [{ name: 'id', type: 'SERIAL', isKey: true }, { name: 'user_id', type: 'INT', isKey: false }, { name: 'total', type: 'DECIMAL', isKey: false }], missingIndex: true }
    ],
    vulnerabilities: [
      { id: 'SEC-101', type: 'Insecure Deserialization / Pickle Load', severity: 'high', file: 'app/services/recommendation.py', line: 128, description: 'Using Python `pickle.loads()` to load ML model recommendations cached in Redis directly without schema check.', remediation: 'Switch to JSON serialization or joblib configurations with secure loading flags.' }
    ],
    refactorings: [
      { id: 'REF-101', type: 'dead_code', title: 'Remove deprecated TensorFlow prediction pipelines', file: 'app/ml/model.py', description: 'Leftover tf-serving logic after migrating fully to PyTorch embeddings. Consumes 320 LOC.', beforeCode: `# TensorFlow endpoints\nimport tensorflow as tf\ndef tf_predict(data):\n  # Legacy calculations...\n  pass`, afterCode: `# TF prediction pipelines removed. Unified with PyTorch inference models.`, impact: 'Cleans up dependencies, decreases bundle weight, and eases deployment container size.' }
    ],
    timeline: [
      { version: 'v1.0.0', date: 'Feb 2026', changes: ['Basic Flask server for product catalogue'], loc: 4500 },
      { version: 'v3.0.0', date: 'Apr 2026', changes: ['Migrated to FastAPI', 'Integrated vector database pgvector', 'Configured celery workers'], loc: 38000 },
      { version: 'v4.1.0', date: 'Jun 2026', changes: ['Added transformer recommendation pipeline', 'Optimized cosine similarity metrics'], loc: 56900 }
    ]
  },
  defi_engine: {
    id: 'defi_engine',
    name: 'Decentralized Finance Engine',
    version: 'v1.0.2-beta',
    mainLanguage: 'Rust',
    totalLoc: 32000,
    files: [
      { name: 'main.rs', path: 'src/main.rs', loc: 420, language: 'rust', type: 'service', vulnerabilities: 0, cpuLoad: 5, memoryAlloc: 80, complexity: 'low', dependencies: ['matching_engine.rs', 'ledger.rs'] },
      { name: 'matching_engine.rs', path: 'src/engine/matching_engine.rs', loc: 3100, language: 'rust', type: 'service', vulnerabilities: 0, cpuLoad: 92, memoryAlloc: 850, complexity: 'high', dependencies: ['ledger.rs'] },
      { name: 'ledger.rs', path: 'src/ledger/ledger.rs', loc: 1800, language: 'rust', type: 'service', vulnerabilities: 0, cpuLoad: 28, memoryAlloc: 400, complexity: 'high', dependencies: ['db.rs'] },
      { name: 'db.rs', path: 'src/database/db.rs', loc: 550, language: 'rust', type: 'db', vulnerabilities: 0, cpuLoad: 12, memoryAlloc: 150, complexity: 'medium', dependencies: [] }
    ],
    apis: [
      { method: 'POST', path: '/api/v1/orders/submit', handler: 'matching_engine.submit_order', avgLatency: 1.2, requestsPerSec: 18500, bottleneck: false },
      { method: 'GET', path: '/api/v1/ledger/balance', handler: 'ledger.get_balance', avgLatency: 8.5, requestsPerSec: 24000, bottleneck: false }
    ],
    tables: [
      { name: 'ledger_entries', rows: 8400000, indexes: ['tx_id_pk', 'account_idx'], columns: [{ name: 'tx_id', type: 'VARCHAR(64)', isKey: true }, { name: 'account_from', type: 'VARCHAR(42)', isKey: false }, { name: 'amount', type: 'NUMERIC(36,18)', isKey: false }], missingIndex: false }
    ],
    vulnerabilities: [
      { id: 'SEC-201', type: 'Arithmetic Overflow Hazard', severity: 'medium', file: 'src/engine/matching_engine.rs', line: 240, description: 'Using native arithmetic operators (`+`, `-`) in ledger balance transfers instead of safe checked operations (`checked_add`, `checked_sub`).', remediation: 'Replace operators with wrapping/checked arithmetic functions to prevent financial integer overflow hazards.' }
    ],
    refactorings: [
      { id: 'REF-201', type: 'tight_coupling', title: 'Isolate ledger persistence from matching calculations', file: 'src/engine/matching_engine.rs', description: 'Engine references ledger state directly, locking DB handles synchronously.', beforeCode: `// matching_engine.rs\nimpl Engine {\n  fn match_order(&mut self) {\n    db::persist_match(order);\n  }\n}`, afterCode: `// Use asynchronous channels to batch-commit ledger operations\nimpl Engine {\n  fn match_order(&mut self, tx: &Sender<MatchEvent>) {\n    tx.send(MatchEvent::Matched(order)).unwrap();\n  }\n}`, impact: 'Boosts transaction throughput by 4x by running ledger writes asynchronously from matching routines.' }
    ],
    timeline: [
      { version: 'v0.1.0', date: 'Mar 2026', changes: ['Initial ledger structs', 'Basic transaction sign validations'], loc: 9200 },
      { version: 'v1.0.2', date: 'Jun 2026', changes: ['Added double-entry ledger safety verification', 'Implemented multithreaded RingBuffer matching engine'], loc: 32000 }
    ]
  }
};
