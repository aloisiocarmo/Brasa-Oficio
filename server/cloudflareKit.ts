import type { CloudflareKitFile } from '../src/types/blog.ts';

export function getCloudflareKitFiles(): CloudflareKitFile[] {
  return [
    {
      id: 'workflow',
      path: '.github/workflows/auto-post.yml',
      title: 'GitHub Action de Postagem Automática',
      description:
        'Executa a cada 12 horas (09h e 21h BRT) ou manualmente via workflow_dispatch, gera um artigo inédito em Markdown dentro de src/content/insights/ e envia commit para o branch main — disparando o deploy automático na Cloudflare.',
      language: 'yaml',
      content: `name: Publicar artigo automatico de churrasco

on:
  schedule:
    # A cada 12 horas: 09:00 e 21:00 BRT (12:00 e 00:00 UTC)
    - cron: "0 0,12 * * *"
  workflow_dispatch:
    inputs:
      categoria:
        description: "Categoria (cortes, receitas ou dicas)"
        required: false
        default: "rotacao"

permissions:
  contents: write

jobs:
  gerar-e-publicar:
    runs-on: ubuntu-latest
    steps:
      - name: Clonar repositorio
        uses: actions/checkout@v5

      - name: Configurar Node.js
        uses: actions/setup-node@v5
        with:
          node-version: "24"
          package-manager-cache: false

      - name: Instalar SDK Gemini
        run: npm install --no-save --no-package-lock --no-audit --no-fund --legacy-peer-deps "@google/genai@^2.4.0"

      - name: Gerar novo artigo em Markdown
        env:
          GEMINI_API_KEY: \${{ secrets.GEMINI_API_KEY }}
          POST_CATEGORY: \${{ github.event.inputs.categoria || 'rotacao' }}
        run: node scripts/generate-post.mjs

      - name: Confirmar commit e acionar Cloudflare Pages
        run: |
          git config user.name "redacao-brasa-oficio"
          git config user.email "bot@brasa-oficio.local"
          git add src/content/insights/
          git diff --cached --quiet || git commit -m "chore(blog): publica novo artigo automatico"
          git push`,
    },
    {
      id: 'script',
      path: 'scripts/generate-post.mjs',
      title: 'Script Gerador (Compatível com fidus-astro)',
      description:
        'Gera o arquivo Markdown com frontmatter YAML compatível com Astro Content Collections (src/content/insights/<slug>.md) e evita repetição de títulos existentes.',
      language: 'javascript',
      content: `import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const CONTENT_DIR = path.resolve("src/content/insights");
const CATEGORIES = ["cortes", "receitas", "dicas"];

function slugify(str) {
  return str
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\\s-]/g, "")
    .trim()
    .replace(/\\s+/g, "-")
    .slice(0, 70);
}

const existingFiles = fs.existsSync(CONTENT_DIR)
  ? fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md"))
  : [];

const mode = process.env.POST_CATEGORY || "rotacao";
const category =
  mode === "rotacao"
    ? CATEGORIES[existingFiles.length % CATEGORIES.length]
    : mode;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.interactions.create({
  model: "gemini-helium",
  system_instruction:
    "Voce e editor de um caderno brasileiro de churrasco chamado Brasa & Oficio. Escreva em portugues do Brasil sobrio, tecnico e editorial, sem emojis.",
  input: \`Escreva um artigo inedito em Markdown com frontmatter YAML (title, description, pubDate, category, readTime, tags) sobre churrasco na categoria "\${category}". Evite os arquivos existentes: \${existingFiles.join(", ")}. Retorne apenas o Markdown pronto.\`,
  store: false,
});

const markdown = response.output_text?.trim();
if (!markdown) {
  throw new Error("Nenhum conteudo retornado.");
}

const titleMatch = markdown.match(/title:\\s*"?([^"\\n]+)"?/i);
const slug = slugify(titleMatch?.[1] || \`artigo-\${Date.now()}\`);
fs.mkdirSync(CONTENT_DIR, { recursive: true });
fs.writeFileSync(path.join(CONTENT_DIR, \`\${slug}.md\`), markdown + "\\n", "utf8");
console.log(\`Artigo salvo: src/content/insights/\${slug}.md\`);`,
    },
    {
      id: 'wrangler',
      path: 'wrangler.toml',
      title: 'Configuração Cloudflare Workers Assets',
      description:
        'Arquivo de referência para deploy estático veloz com npx wrangler deploy no Cloudflare Workers & Pages conectado ao seu repositório GitHub.',
      language: 'toml',
      content: `name = "brasa-oficio"
compatibility_date = "2026-12-01"

[assets]
directory = "./dist"
not_found_handling = "single-page-application"`,
    },
    {
      id: 'content-config',
      path: 'src/content/config.ts',
      title: 'Schema Astro Content Collections (Fidus)',
      description:
        'Garante validação estrita dos campos dos artigos de churrasco dentro do tema agnilem/fidus-astro antes de cada build na Cloudflare.',
      language: 'typescript',
      content: `import { defineCollection, z } from "astro:content";

const insights = defineCollection({
  type: "content",
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    description: z.string(),
    pubDate: z.coerce.date(),
    category: z.enum(["cortes", "receitas", "dicas"]),
    catalogCode: z.string().optional(),
    author: z.string().default("Henrique Albuquerque"),
    readTime: z.string().default("5 min"),
    image: z.string().optional(),
    imageCaption: z.string().optional(),
    difficulty: z.enum(["Iniciante", "Intermediário", "Mestre"]).optional(),
    fireTemp: z.string().optional(),
    internalTemp: z.string().optional(),
    totalTime: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { insights };`,
    },
  ];
}
