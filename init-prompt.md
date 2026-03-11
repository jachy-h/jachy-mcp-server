你是一个资深架构师。请帮我搭建一个 MCP Server 项目的初始骨架。

## 项目目标
这是一个**个人专属 MCP Server**，用于集中管理我的自动化工具，
供 nanobot、qwen、Cursor 等不同 AI Agent 统一调用。
当前阶段先实现 Discord Forum 发帖功能，
但需要为未来持续扩展打好基础。

## 技术栈
- 语言：TypeScript（严格模式，tsconfig strict: true）
- MCP 框架：@modelcontextprotocol/sdk
- 运行时：Node.js 22+
- 包管理：pnpm
- 构建：tsc
- 代码规范：ESLint + Prettier，类型注解全覆盖，JSDoc 必须写

## 要求

### 项目结构
按"业务领域"组织，每个领域是独立模块，server 入口统一注册所有工具。
结构示例（可根据实际调整）：
my-mcp-server/
├── src/
│   ├── index.ts                # 入口，启动 MCP server，注册所有 tool
│   ├── tools/
│   │   ├── index.ts            # 统一导出所有 tool，供 index.ts 一次性注册
│   │   ├── discord/            # 第一个领域
│   │   │   ├── index.ts        # 导出该领域所有 tool
│   │   │   ├── forum.ts        # 具体工具实现
│   │   │   └── helpers.ts      # 该领域内部复用逻辑
│   │   └── _template/          # 新增领域时复制此模板
│   │       ├── index.ts
│   │       └── exampleTool.ts
│   ├── core/
│   │   ├── config.ts           # 统一读取环境变量，启动时校验必填项
│   │   └── httpClient.ts       # 共享的 fetch 封装（含重试/错误处理）
│   └── types/
│       └── index.ts            # 全局共享类型定义
├── tests/
│   └── tools/
│       └── discord/
├── .env.example                # 列出所有必需的环境变量（不含真实值）
├── .eslintrc.json
├── .prettierrc
├── tsconfig.json
├── package.json
└── README.md

### 可扩展性设计
- 新增一个领域时，只需：
  ① 在 src/tools/ 下建文件夹
  ② 在 src/tools/index.ts 中 import 并 re-export
  ③ 无需改动 src/index.ts 任何逻辑
- 不允许在工具实现文件里直接读取 process.env，
  必须通过 core/config.ts 统一管理，启动时如缺少必填变量应立即报错退出
- HTTP 请求统一使用 core/httpClient.ts 封装，
  支持：自动重试、统一错误格式、请求日志

### Tool 定义规范
每个 tool 以统一结构导出，方便 index.ts 批量注册：
interface ToolDefinition {
  name: string;           // MCP tool name，snake_case
  description: string;    // 直接作为 MCP description，需清晰描述功能、参数、返回值
  inputSchema: object;    // JSON Schema 格式
  handler: (input: unknown) => Promise<string>;
}

### 文档要求
- README.md 包含：项目简介、快速启动、如何新增一个新领域（step-by-step）、
  如何在 nanobot / Claude Desktop / Cursor 中接入（附 config.json 示例）
- _template/ 目录附带 HOWTO.md，说明如何基于模板添加新工具
- 每个 tool 的 description 字段写清楚：功能、参数含义、返回值格式、可能的报错

### 其他
- .env.example 注释说明每个变量的用途和获取方式
- package.json scripts 包含：dev（ts-node watch）、build（tsc）、
  start（运行编译产物）、test、lint、format
- 给我一个 Makefile，包含 install / dev / build / start / test / lint 命令
- tsconfig.json 输出到 dist/，sourceMap 开启

## 交付物
请直接生成所有文件的完整内容，不要只给结构示意图。
从 package.json 开始，然后 tsconfig.json、src/core/、src/tools/、
src/index.ts，最后 README.md。