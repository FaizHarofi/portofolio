import { iconLibrary } from "@/resources/icons";

export type TechIconCategory =
  | "languages"
  | "frontend"
  | "backend"
  | "mobile"
  | "database"
  | "devops"
  | "ai"
  | "design";

export interface TechIconCategoryMeta {
  id: TechIconCategory;
  label: {
    en: string;
    id: string;
  };
  shortLabel: {
    en: string;
    id: string;
  };
}

export const TECH_ICON_CATEGORIES: TechIconCategoryMeta[] = [
  { id: "languages", label: { en: "Languages", id: "Bahasa Pemrograman" }, shortLabel: { en: "Languages", id: "Bahasa" } },
  { id: "frontend", label: { en: "Frontend & UI", id: "Frontend & UI" }, shortLabel: { en: "Frontend", id: "Frontend" } },
  { id: "backend", label: { en: "Backend & API", id: "Backend & API" }, shortLabel: { en: "Backend", id: "Backend" } },
  { id: "mobile", label: { en: "Mobile & Desktop", id: "Mobile & Desktop" }, shortLabel: { en: "Mobile", id: "Mobile" } },
  { id: "database", label: { en: "Database & BaaS", id: "Database & BaaS" }, shortLabel: { en: "Database", id: "Database" } },
  { id: "devops", label: { en: "Cloud, DevOps & Tools", id: "Cloud, DevOps & Tools" }, shortLabel: { en: "DevOps", id: "DevOps" } },
  { id: "ai", label: { en: "AI & Data", id: "AI & Data" }, shortLabel: { en: "AI", id: "AI" } },
  { id: "design", label: { en: "Design & IDE", id: "Desain & IDE" }, shortLabel: { en: "Design", id: "Desain" } },
];

export interface TechIconOption {
  slug: string;
  label: string;
  category: TechIconCategory;
  /** Exact key in `tech-stack-icons`; omitted when served via `react-icons` fallback (e.g. `c`). */
  stackIcon?: string;
  keywords?: string[];
}

/** Curated, deduplicated catalog grouped by category for admin selects. */
export const TECH_ICON_CATALOG: TechIconOption[] = [
  // Languages
  { slug: "javascript", label: "JavaScript", category: "languages", stackIcon: "js", keywords: ["js", "ecmascript"] },
  { slug: "typescript", label: "TypeScript", category: "languages", stackIcon: "typescript", keywords: ["ts"] },
  { slug: "python", label: "Python", category: "languages", stackIcon: "python", keywords: ["py"] },
  { slug: "java", label: "Java", category: "languages", stackIcon: "java" },
  { slug: "c", label: "C", category: "languages", keywords: ["clang"] },
  { slug: "cpp", label: "C++", category: "languages", stackIcon: "c++", keywords: ["cplusplus", "c++"] },
  { slug: "csharp", label: "C#", category: "languages", stackIcon: "csharp", keywords: ["c#", "dotnet"] },
  { slug: "go", label: "Go", category: "languages", stackIcon: "go", keywords: ["golang"] },
  { slug: "rust", label: "Rust", category: "languages", stackIcon: "rust", keywords: ["rs"] },
  { slug: "php", label: "PHP", category: "languages", stackIcon: "php" },
  { slug: "ruby", label: "Ruby", category: "languages", stackIcon: "ruby", keywords: ["rb"] },
  { slug: "swift", label: "Swift", category: "languages", stackIcon: "swift", keywords: ["ios"] },
  { slug: "kotlin", label: "Kotlin", category: "languages", stackIcon: "kotlin", keywords: ["kt"] },
  { slug: "dart", label: "Dart", category: "languages", stackIcon: "dart" },
  { slug: "scala", label: "Scala", category: "languages", stackIcon: "scala" },
  { slug: "elixir", label: "Elixir", category: "languages", stackIcon: "elixir" },
  { slug: "erlang", label: "Erlang", category: "languages", stackIcon: "erlang" },
  { slug: "haskell", label: "Haskell", category: "languages", stackIcon: "haskell" },
  { slug: "clojure", label: "Clojure", category: "languages", stackIcon: "clojure" },
  { slug: "ocaml", label: "OCaml", category: "languages", stackIcon: "ocaml" },
  { slug: "crystal", label: "Crystal", category: "languages", stackIcon: "crystal" },
  { slug: "nim", label: "Nim", category: "languages", stackIcon: "nim" },
  { slug: "lua", label: "Lua", category: "languages", stackIcon: "lua" },
  { slug: "perl", label: "Perl", category: "languages", stackIcon: "perl" },
  { slug: "r", label: "R", category: "languages", stackIcon: "r", keywords: ["rlang", "statistics"] },
  { slug: "zig", label: "Zig", category: "languages", stackIcon: "zig" },
  { slug: "solidity", label: "Solidity", category: "languages", stackIcon: "solidity", keywords: ["web3", "ethereum"] },
  { slug: "vyper", label: "Vyper", category: "languages", stackIcon: "vyper", keywords: ["web3"] },
  { slug: "bash", label: "Bash", category: "languages", stackIcon: "bash", keywords: ["shell", "sh"] },
  { slug: "powershell", label: "PowerShell", category: "languages", stackIcon: "powershell", keywords: ["ps1", "pwsh"] },
  { slug: "html5", label: "HTML", category: "languages", stackIcon: "html5", keywords: ["html"] },
  { slug: "css3", label: "CSS", category: "languages", stackIcon: "css3", keywords: ["css", "css5"] },
  { slug: "webassembly", label: "WebAssembly", category: "languages", stackIcon: "webassembly", keywords: ["wasm"] },
  { slug: "visualbasic", label: "Visual Basic", category: "languages", stackIcon: "visualbasic", keywords: ["vb", "vbnet"] },
  { slug: "nasm", label: "Assembly (NASM)", category: "languages", stackIcon: "nasm", keywords: ["asm", "assembly"] },
  { slug: "markdown", label: "Markdown", category: "languages", stackIcon: "markdown", keywords: ["md", "mdx"] },
  { slug: "json", label: "JSON", category: "languages", stackIcon: "json" },
  { slug: "yaml", label: "YAML", category: "languages", stackIcon: "yaml", keywords: ["yml"] },
  { slug: "xml", label: "XML", category: "languages", stackIcon: "xml" },

  // Frontend & UI
  { slug: "react", label: "React", category: "frontend", stackIcon: "react", keywords: ["reactjs"] },
  { slug: "nextjs", label: "Next.js", category: "frontend", stackIcon: "nextjs2", keywords: ["next", "nextdotjs"] },
  { slug: "vuejs", label: "Vue.js", category: "frontend", stackIcon: "vuejs", keywords: ["vue"] },
  { slug: "nuxtjs", label: "Nuxt", category: "frontend", stackIcon: "nuxtjs", keywords: ["nuxt"] },
  { slug: "sveltejs", label: "Svelte", category: "frontend", stackIcon: "sveltejs", keywords: ["svelte", "sveltekit"] },
  { slug: "astro", label: "Astro", category: "frontend", stackIcon: "astro" },
  { slug: "angular", label: "Angular", category: "frontend", stackIcon: "angular" },
  { slug: "remix", label: "Remix", category: "frontend", stackIcon: "remix" },
  { slug: "solidjs", label: "SolidJS", category: "frontend", stackIcon: "solidjs", keywords: ["solid"] },
  { slug: "qwik", label: "Qwik", category: "frontend", stackIcon: "qwik" },
  { slug: "preact", label: "Preact", category: "frontend", stackIcon: "preact" },
  { slug: "tailwindcss", label: "Tailwind CSS", category: "frontend", stackIcon: "tailwindcss", keywords: ["tailwind"] },
  { slug: "sass", label: "Sass / SCSS", category: "frontend", stackIcon: "sass", keywords: ["scss"] },
  { slug: "less", label: "Less", category: "frontend", stackIcon: "less" },
  { slug: "postcss", label: "PostCSS", category: "frontend", stackIcon: "postcss" },
  { slug: "bootstrap", label: "Bootstrap", category: "frontend", stackIcon: "bootstrap5" },
  { slug: "shadcnui", label: "shadcn/ui", category: "frontend", stackIcon: "shadcnui", keywords: ["shadcn"] },
  { slug: "radixui", label: "Radix UI", category: "frontend", stackIcon: "radixui", keywords: ["radix"] },
  { slug: "materialui", label: "Material UI", category: "frontend", stackIcon: "materialui", keywords: ["mui"] },
  { slug: "chakraui", label: "Chakra UI", category: "frontend", stackIcon: "chakraui", keywords: ["chakra"] },
  { slug: "antd", label: "Ant Design", category: "frontend", stackIcon: "antd", keywords: ["ant"] },
  { slug: "headlessui", label: "Headless UI", category: "frontend", stackIcon: "headlessui" },
  { slug: "styledcomponents", label: "styled-components", category: "frontend", stackIcon: "styledcomponents" },
  { slug: "motion", label: "Motion", category: "frontend", stackIcon: "motion", keywords: ["framer-motion"] },
  { slug: "gsap", label: "GSAP", category: "frontend", stackIcon: "gsap", keywords: ["greensock"] },
  { slug: "threejs", label: "Three.js", category: "frontend", stackIcon: "threejs", keywords: ["three", "webgl"] },
  { slug: "d3js", label: "D3.js", category: "frontend", stackIcon: "d3js", keywords: ["d3"] },
  { slug: "chartjs", label: "Chart.js", category: "frontend", stackIcon: "chartjs" },
  { slug: "htmx", label: "HTMX", category: "frontend", stackIcon: "htmx" },
  { slug: "alpinejs", label: "Alpine.js", category: "frontend", stackIcon: "alpinejs", keywords: ["alpine"] },
  { slug: "redux", label: "Redux", category: "frontend", stackIcon: "redux" },
  { slug: "zustand", label: "Zustand", category: "frontend", stackIcon: "zustand" },
  { slug: "reactquery", label: "TanStack Query", category: "frontend", stackIcon: "reactquery", keywords: ["react-query"] },
  { slug: "reactrouter", label: "React Router", category: "frontend", stackIcon: "reactrouter" },
  { slug: "tanstack", label: "TanStack", category: "frontend", stackIcon: "tanstack" },
  { slug: "storybook", label: "Storybook", category: "frontend", stackIcon: "storybook" },
  { slug: "zod", label: "Zod", category: "frontend", stackIcon: "zod" },
  { slug: "jquery", label: "jQuery", category: "frontend", stackIcon: "jquery" },
  { slug: "pwa", label: "PWA", category: "frontend", stackIcon: "pwa" },
  { slug: "webflow", label: "Webflow", category: "frontend", stackIcon: "webflow" },

  // Backend & API
  { slug: "nodejs", label: "Node.js", category: "backend", stackIcon: "nodejs", keywords: ["node", "nodedotjs"] },
  { slug: "bun", label: "Bun", category: "backend", stackIcon: "bunjs", keywords: ["bunjs"] },
  { slug: "deno", label: "Deno", category: "backend", stackIcon: "deno" },
  { slug: "expressjs", label: "Express.js", category: "backend", stackIcon: "expressjs", keywords: ["express"] },
  { slug: "nestjs", label: "NestJS", category: "backend", stackIcon: "nestjs", keywords: ["nest"] },
  { slug: "fastify", label: "Fastify", category: "backend", stackIcon: "fastify" },
  { slug: "hono", label: "Hono", category: "backend", stackIcon: "hono" },
  { slug: "laravel", label: "Laravel", category: "backend", stackIcon: "laravel" },
  { slug: "codeigniter", label: "CodeIgniter", category: "backend", stackIcon: "codeigniter", keywords: ["ci"] },
  { slug: "symfony", label: "Symfony", category: "backend", stackIcon: "symfony" },
  { slug: "cakephp", label: "CakePHP", category: "backend", stackIcon: "cakephp" },
  { slug: "django", label: "Django", category: "backend", stackIcon: "django" },
  { slug: "fastapi", label: "FastAPI", category: "backend", stackIcon: "fastapi" },
  { slug: "flask", label: "Flask", category: "backend", stackIcon: "flask" },
  { slug: "spring", label: "Spring Boot", category: "backend", stackIcon: "spring", keywords: ["springboot"] },
  { slug: "rails", label: "Ruby on Rails", category: "backend", stackIcon: "rails", keywords: ["ror"] },
  { slug: "phoenix", label: "Phoenix", category: "backend", stackIcon: "phoenix" },
  { slug: "netcore", label: ".NET", category: "backend", stackIcon: "netcore", keywords: ["dotnet", "aspnet"] },
  { slug: "graphql", label: "GraphQL", category: "backend", stackIcon: "graphql", keywords: ["gql"] },
  { slug: "apollographql", label: "Apollo GraphQL", category: "backend", stackIcon: "apollographql", keywords: ["apollo"] },
  { slug: "trpc", label: "tRPC", category: "backend", stackIcon: "tRPC" },
  { slug: "socketio", label: "Socket.IO", category: "backend", stackIcon: "socketio", keywords: ["websocket"] },
  { slug: "swagger", label: "Swagger", category: "backend", stackIcon: "swagger" },
  { slug: "openapi", label: "OpenAPI", category: "backend", stackIcon: "openapi" },
  { slug: "auth0", label: "Auth0", category: "backend", stackIcon: "auth0" },
  { slug: "clerk", label: "Clerk", category: "backend", stackIcon: "clerk" },
  { slug: "stripe", label: "Stripe", category: "backend", stackIcon: "stripe" },
  { slug: "resend", label: "Resend", category: "backend", stackIcon: "resend" },
  { slug: "twilio", label: "Twilio", category: "backend", stackIcon: "twilio" },
  { slug: "wordpress", label: "WordPress", category: "backend", stackIcon: "wordpress", keywords: ["wp"] },
  { slug: "drupal", label: "Drupal", category: "backend", stackIcon: "drupal" },
  { slug: "shopify", label: "Shopify", category: "backend" },
  { slug: "woocommerce", label: "WooCommerce", category: "backend", stackIcon: "woocommerce" },
  { slug: "payload", label: "Payload CMS", category: "backend", stackIcon: "payload" },
  { slug: "sanity", label: "Sanity", category: "backend", stackIcon: "sanity" },

  // Mobile & Desktop
  { slug: "flutter", label: "Flutter", category: "mobile", stackIcon: "flutter" },
  { slug: "reactnative", label: "React Native", category: "mobile", stackIcon: "reactnative", keywords: ["rn"] },
  { slug: "expo", label: "Expo", category: "mobile", stackIcon: "expo" },
  { slug: "android", label: "Android", category: "mobile", stackIcon: "android" },
  { slug: "ionic", label: "Ionic", category: "mobile", stackIcon: "ionic" },
  { slug: "capacitor", label: "Capacitor", category: "mobile", stackIcon: "capacitor" },
  { slug: "electron", label: "Electron", category: "mobile", stackIcon: "electron" },
  { slug: "tauri", label: "Tauri", category: "mobile", stackIcon: "tauri" },
  { slug: "unity", label: "Unity", category: "mobile", stackIcon: "unity" },
  { slug: "unrealengine", label: "Unreal Engine", category: "mobile", stackIcon: "unrealengine", keywords: ["ue5"] },
  { slug: "qt", label: "Qt", category: "mobile", stackIcon: "qt" },
  { slug: "xamarin", label: "Xamarin", category: "mobile", stackIcon: "xamarin" },

  // Database & BaaS
  { slug: "postgresql", label: "PostgreSQL", category: "database", stackIcon: "postgresql", keywords: ["postgres", "psql"] },
  { slug: "mysql", label: "MySQL", category: "database", stackIcon: "mysql" },
  { slug: "mariadb", label: "MariaDB", category: "database", stackIcon: "mariadb" },
  { slug: "sqlite", label: "SQLite", category: "database", stackIcon: "sqlite" },
  { slug: "mongodb", label: "MongoDB", category: "database", stackIcon: "mongodb", keywords: ["mongo"] },
  { slug: "redis", label: "Redis", category: "database", stackIcon: "redis" },
  { slug: "supabase", label: "Supabase", category: "database", stackIcon: "supabase" },
  { slug: "firebase", label: "Firebase", category: "database", stackIcon: "firebase" },
  { slug: "appwrite", label: "Appwrite", category: "database", stackIcon: "appwrite" },
  { slug: "convex", label: "Convex", category: "database", stackIcon: "convex" },
  { slug: "prisma", label: "Prisma", category: "database", stackIcon: "prisma" },
  { slug: "drizzle", label: "Drizzle ORM", category: "database", stackIcon: "drizzle" },
  { slug: "typeorm", label: "TypeORM", category: "database", stackIcon: "typeorm" },
  { slug: "sequelize", label: "Sequelize", category: "database", stackIcon: "sequelize" },
  { slug: "mongoose", label: "Mongoose", category: "database", stackIcon: "mongoose" },
  { slug: "neon", label: "Neon", category: "database", stackIcon: "neon" },
  { slug: "turso", label: "Turso", category: "database", stackIcon: "turso" },
  { slug: "planetscale", label: "PlanetScale", category: "database", stackIcon: "planetscale" },
  { slug: "dynamodb", label: "DynamoDB", category: "database", stackIcon: "dynamodb" },
  { slug: "neo4j", label: "Neo4j", category: "database", stackIcon: "neo4j" },
  { slug: "clickhouse", label: "ClickHouse", category: "database", stackIcon: "clickhouse" },
  { slug: "duckdb", label: "DuckDB", category: "database", stackIcon: "duckdb" },
  { slug: "elastic", label: "Elasticsearch", category: "database", stackIcon: "elastic" },
  { slug: "cassandradb", label: "Cassandra", category: "database", stackIcon: "cassandradb" },
  { slug: "oracle", label: "Oracle DB", category: "database", stackIcon: "oracle" },
  { slug: "rabbitmq", label: "RabbitMQ", category: "database", stackIcon: "rabbitmq" },
  { slug: "kafka", label: "Apache Kafka", category: "database", stackIcon: "apache-kafka", keywords: ["apachekafka"] },

  // Cloud, DevOps & Tools
  { slug: "git", label: "Git", category: "devops", stackIcon: "git" },
  { slug: "github", label: "GitHub", category: "devops", stackIcon: "github" },
  { slug: "gitlab", label: "GitLab", category: "devops", stackIcon: "gitlab" },
  { slug: "bitbucket", label: "Bitbucket", category: "devops", stackIcon: "bitbucket" },
  { slug: "githubactions", label: "GitHub Actions", category: "devops", stackIcon: "github-actions", keywords: ["ci", "cd"] },
  { slug: "docker", label: "Docker", category: "devops", stackIcon: "docker" },
  { slug: "kubernetes", label: "Kubernetes", category: "devops", stackIcon: "kubernetes", keywords: ["k8s"] },
  { slug: "podman", label: "Podman", category: "devops", stackIcon: "podman" },
  { slug: "aws", label: "AWS", category: "devops", stackIcon: "aws", keywords: ["amazon"] },
  { slug: "gcloud", label: "Google Cloud", category: "devops", stackIcon: "gcloud", keywords: ["gcp"] },
  { slug: "azure", label: "Azure", category: "devops", stackIcon: "azure" },
  { slug: "cloudflare", label: "Cloudflare", category: "devops", stackIcon: "cloudflare" },
  { slug: "cloudflareworkers", label: "Cloudflare Workers", category: "devops", stackIcon: "cloudflare-workers" },
  { slug: "vercel", label: "Vercel", category: "devops", stackIcon: "vercel" },
  { slug: "netlify", label: "Netlify", category: "devops", stackIcon: "netlify" },
  { slug: "railway", label: "Railway", category: "devops", stackIcon: "railway" },
  { slug: "render", label: "Render", category: "devops", stackIcon: "render" },
  { slug: "flyio", label: "Fly.io", category: "devops", stackIcon: "flyio" },
  { slug: "digitalocean", label: "DigitalOcean", category: "devops", stackIcon: "digitalocean" },
  { slug: "heroku", label: "Heroku", category: "devops", stackIcon: "heroku" },
  { slug: "nginx", label: "Nginx", category: "devops", stackIcon: "nginx" },
  { slug: "apache", label: "Apache", category: "devops", stackIcon: "apache" },
  { slug: "linux", label: "Linux", category: "devops", stackIcon: "linux" },
  { slug: "ubuntu", label: "Ubuntu", category: "devops", stackIcon: "ubuntu" },
  { slug: "terraform", label: "Terraform", category: "devops", stackIcon: "terraform" },
  { slug: "pulumi", label: "Pulumi", category: "devops", stackIcon: "pulumi" },
  { slug: "vitejs", label: "Vite", category: "devops", stackIcon: "vitejs", keywords: ["vite"] },
  { slug: "webpack", label: "Webpack", category: "devops", stackIcon: "webpack" },
  { slug: "esbuild", label: "esbuild", category: "devops", stackIcon: "esbuild" },
  { slug: "rollup", label: "Rollup", category: "devops", stackIcon: "rollup" },
  { slug: "turborepo", label: "Turborepo", category: "devops", stackIcon: "turborepo", keywords: ["turbo"] },
  { slug: "pnpm", label: "pnpm", category: "devops", stackIcon: "pnpm" },
  { slug: "npm", label: "npm", category: "devops", stackIcon: "npm" },
  { slug: "yarn", label: "Yarn", category: "devops", stackIcon: "yarn" },
  { slug: "biomejs", label: "Biome", category: "devops", stackIcon: "biomejs", keywords: ["biome"] },
  { slug: "eslint", label: "ESLint", category: "devops", stackIcon: "eslint" },
  { slug: "prettier", label: "Prettier", category: "devops", stackIcon: "prettier" },
  { slug: "vitest", label: "Vitest", category: "devops", stackIcon: "vitest" },
  { slug: "jest", label: "Jest", category: "devops", stackIcon: "jest" },
  { slug: "playwright", label: "Playwright", category: "devops", stackIcon: "playwright" },
  { slug: "cypress", label: "Cypress", category: "devops", stackIcon: "cypress" },
  { slug: "postman", label: "Postman", category: "devops", stackIcon: "postman" },
  { slug: "insomnia", label: "Insomnia", category: "devops", stackIcon: "insomnia" },
  { slug: "sentry", label: "Sentry", category: "devops", stackIcon: "sentry" },
  { slug: "grafana", label: "Grafana", category: "devops", stackIcon: "grafana" },
  { slug: "prometheus", label: "Prometheus", category: "devops", stackIcon: "prometheus" },
  { slug: "datadog", label: "Datadog", category: "devops", stackIcon: "datadog" },
  { slug: "posthog", label: "PostHog", category: "devops", stackIcon: "posthog" },

  // AI & Data
  { slug: "openai", label: "OpenAI", category: "ai", stackIcon: "openai", keywords: ["chatgpt", "gpt"] },
  { slug: "claude", label: "Claude", category: "ai", stackIcon: "claude" },
  { slug: "anthropic", label: "Anthropic", category: "ai", stackIcon: "anthropic" },
  { slug: "gemini", label: "Gemini", category: "ai", stackIcon: "gemini" },
  { slug: "deepseek", label: "DeepSeek", category: "ai", stackIcon: "deepseek" },
  { slug: "mistral", label: "Mistral AI", category: "ai", stackIcon: "mistral" },
  { slug: "ollama", label: "Ollama", category: "ai", stackIcon: "ollama" },
  { slug: "huggingface", label: "Hugging Face", category: "ai", stackIcon: "huggingface", keywords: ["hf"] },
  { slug: "langchain", label: "LangChain", category: "ai", stackIcon: "langchain" },
  { slug: "langgraph", label: "LangGraph", category: "ai", stackIcon: "langgraph" },
  { slug: "pytorch", label: "PyTorch", category: "ai", stackIcon: "pytorch" },
  { slug: "tensorflow", label: "TensorFlow", category: "ai", stackIcon: "tensorflow", keywords: ["tf"] },
  { slug: "scikitlearn", label: "scikit-learn", category: "ai", stackIcon: "scikitlearn", keywords: ["sklearn"] },
  { slug: "pandas", label: "Pandas", category: "ai", stackIcon: "pandas" },
  { slug: "numpy", label: "NumPy", category: "ai", stackIcon: "numpy" },
  { slug: "opencv", label: "OpenCV", category: "ai", stackIcon: "opencv" },
  { slug: "streamlit", label: "Streamlit", category: "ai", stackIcon: "streamlit" },
  { slug: "gradio", label: "Gradio", category: "ai", stackIcon: "gradio" },
  { slug: "n8n", label: "n8n", category: "ai", stackIcon: "n8n", keywords: ["automation"] },
  { slug: "mcp", label: "MCP", category: "ai", stackIcon: "mcp", keywords: ["model context protocol"] },
  { slug: "v0", label: "v0", category: "ai", stackIcon: "v0" },
  { slug: "lovable", label: "Lovable", category: "ai", stackIcon: "lovable" },

  // Design & IDE
  { slug: "figma", label: "Figma", category: "design", stackIcon: "figma" },
  { slug: "framer", label: "Framer", category: "design", stackIcon: "framer" },
  { slug: "photoshop", label: "Photoshop", category: "design", stackIcon: "photoshop", keywords: ["ps", "adobe"] },
  { slug: "illustrator", label: "Illustrator", category: "design", stackIcon: "adobeillustrator", keywords: ["ai", "adobe"] },
  { slug: "aftereffects", label: "After Effects", category: "design", stackIcon: "ae", keywords: ["ae", "adobe"] },
  { slug: "premierepro", label: "Premiere Pro", category: "design", stackIcon: "premierepro", keywords: ["pr", "adobe"] },
  { slug: "lightroom", label: "Lightroom", category: "design", stackIcon: "lightroom", keywords: ["lr", "adobe"] },
  { slug: "xd", label: "Adobe XD", category: "design", stackIcon: "xd" },
  { slug: "canva", label: "Canva", category: "design", stackIcon: "canva" },
  { slug: "sketch", label: "Sketch", category: "design", stackIcon: "sketch" },
  { slug: "miro", label: "Miro", category: "design", stackIcon: "miro" },
  { slug: "vscode", label: "VS Code", category: "design", stackIcon: "vscode", keywords: ["visual studio code"] },
  { slug: "cursor", label: "Cursor", category: "design", stackIcon: "cursor" },
  { slug: "windsurf", label: "Windsurf", category: "design", stackIcon: "windsurf" },
  { slug: "neovim", label: "Neovim", category: "design", stackIcon: "neovim", keywords: ["nvim"] },
  { slug: "vim", label: "Vim", category: "design", stackIcon: "vim" },
  { slug: "zed", label: "Zed", category: "design", stackIcon: "zed" },
  { slug: "xcode", label: "Xcode", category: "design", stackIcon: "xcode" },
  { slug: "visualstudio", label: "Visual Studio", category: "design", stackIcon: "visualstudio" },
  { slug: "webstorm", label: "WebStorm", category: "design", stackIcon: "webstorm", keywords: ["jetbrains"] },
  { slug: "pycharm", label: "PyCharm", category: "design", stackIcon: "pycharm", keywords: ["jetbrains"] },
  { slug: "phpstorm", label: "PhpStorm", category: "design", stackIcon: "phpstorm", keywords: ["jetbrains"] },
  { slug: "notion", label: "Notion", category: "design", stackIcon: "notion" },
  { slug: "linear", label: "Linear", category: "design", stackIcon: "linear" },
  { slug: "jira", label: "Jira", category: "design", stackIcon: "jira" },
  { slug: "trello", label: "Trello", category: "design", stackIcon: "trello" },
  { slug: "slack", label: "Slack", category: "design", stackIcon: "slack" },
];

/** Common ways people type a tech name that differ from the icon slug. */
const ALIASES: Record<string, string> = {
  bunjs: "bun",
  cplusplus: "cpp",
  "c++": "cpp",
  "c#": "csharp",
  css: "css3",
  css5: "css3",
  express: "expressjs",
  gcp: "gcloud",
  golang: "go",
  html: "html5",
  js: "javascript",
  k8s: "kubernetes",
  mongo: "mongodb",
  mui: "materialui",
  nest: "nestjs",
  next: "nextjs",
  nextdotjs: "nextjs",
  node: "nodejs",
  nodedotjs: "nodejs",
  nuxt: "nuxtjs",
  postgres: "postgresql",
  py: "python",
  reactjs: "react",
  rn: "reactnative",
  ror: "rails",
  scss: "sass",
  shadcn: "shadcnui",
  sklearn: "scikitlearn",
  solid: "solidjs",
  springboot: "spring",
  svelte: "sveltejs",
  tailwind: "tailwindcss",
  three: "threejs",
  ts: "typescript",
  turbo: "turborepo",
  vite: "vitejs",
  vue: "vuejs",
  wasm: "webassembly",
  wp: "wordpress",
};

/** Normalize preserving `+` and `#` so `C`, `C++`, and `C#` stay distinct. */
function normalizeTechSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9+#]/g, "");
}

function normalizeAlphaNum(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Build fast lookup map from canonical slugs, labels, stackIcon names, and explicit aliases. */
const STACK_ICON_MAP: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  const bySlug = new Map<string, string>();

  for (const item of TECH_ICON_CATALOG) {
    if (!item.stackIcon) continue;
    bySlug.set(item.slug, item.stackIcon);
    const keys = [item.slug, item.label, item.stackIcon];
    for (const raw of keys) {
      const exact = normalizeTechSlug(raw);
      if (exact && !map[exact]) map[exact] = item.stackIcon;
      const alpha = normalizeAlphaNum(raw);
      // Avoid collapsing "C++" or "C#" into "c"
      if (alpha && alpha === exact && !map[alpha]) map[alpha] = item.stackIcon;
    }
  }

  for (const [alias, targetSlug] of Object.entries(ALIASES)) {
    const icon = bySlug.get(targetSlug);
    if (icon) {
      map[alias] = icon;
    }
  }

  return map;
})();

export function getTechIconLabel(value: string | null | undefined): string {
  if (!value) return "";
  const exact = normalizeTechSlug(value);
  const canonical = ALIASES[exact] ?? exact;
  const match = TECH_ICON_CATALOG.find(
    (item) =>
      normalizeTechSlug(item.slug) === exact ||
      normalizeTechSlug(item.slug) === canonical ||
      normalizeTechSlug(item.label) === exact ||
      (item.stackIcon && normalizeTechSlug(item.stackIcon) === exact),
  );
  return match?.label ?? value;
}

export const TECH_ICON_SUGGESTIONS: string[] = TECH_ICON_CATALOG.map((item) => item.slug);

/** "Next.js, HTML" -> ["Next.js", "HTML"] */
export function parseTechList(tag: string | null | undefined): string[] {
  return (tag ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Resolve a tech name/slug to its `tech-stack-icons` multi-color icon name. */
export function stackIconName(name: string | null | undefined): string | null {
  if (!name) return null;
  const exact = normalizeTechSlug(name);
  if (!exact) return null;
  if (STACK_ICON_MAP[exact]) return STACK_ICON_MAP[exact];
  const canonical = ALIASES[exact];
  if (canonical && STACK_ICON_MAP[canonical]) return STACK_ICON_MAP[canonical];
  return null;
}

/** Best-effort match of a free-text tech name to an iconLibrary key. */
export function techIconKey(name: string): string | null {
  const exact = normalizeTechSlug(name);
  if (!exact) return null;
  const key = ALIASES[exact] ?? exact;
  if (key in iconLibrary) return key;
  if (key === "html5" && "html" in iconLibrary) return "html";
  if (key === "expressjs" && "express" in iconLibrary) return "express";
  if (key === "vuejs" && "vue" in iconLibrary) return "vue";
  if (key === "sveltejs" && "svelte" in iconLibrary) return "svelte";
  return null;
}
