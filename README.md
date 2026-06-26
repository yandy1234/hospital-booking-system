# 医院在线医疗预约系统 (Hospital Booking System)

> 一个面向患者、医生和管理员的三角色综合性医疗服务平台，支持在线预约挂号、医生排班管理、AI 自动审核等核心功能。

[![Tech](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase)](https://supabase.com)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

## ✨ 核心功能

### 三端差异化体验
- **患者端**：科室导航、医生检索（按科室/职称/姓名）、在线预约挂号、就诊记录查询、个人中心
- **医生端**：出诊排班管理、患者预约审核、就诊记录录入、个人资料维护
- **管理员端**：用户/科室/医生管理、预约数据统计、系统设置

### AI 自动化
- 标记为 `is_ai = true` 的医生在收到新预约时，由 Supabase Edge Function (`ai-auto-review`) 自动审核
- 基于排班容量、可用状态做规则判断
- 详见 `supabase/functions/ai-auto-review/index.ts`

### 完整数据库设计
- 4 个迁移脚本 + 1 个完整 schema dump
- 三类角色：patient / doctor / admin（含审核状态机）
- 预约状态机：pending → confirmed → completed / cancelled

## 🛠 技术栈

| 类别 | 选型 |
|------|------|
| 前端框架 | React 18 + Vite 7 (rolldown) + TypeScript 5 |
| UI 组件 | shadcn/ui (Radix UI + TailwindCSS 3) |
| 路由 | react-router v7 |
| 状态/数据 | TanStack Query (QRCodedataURL 组件用), ky, axios |
| 表单 | react-hook-form + zod |
| 后端 | Supabase (PostgreSQL + Auth + Edge Functions) |
| 代码质量 | Biome 2 + TypeScript Native Preview |

## 📁 目录结构

```
hospital-booking-system/
├── .env.example          # 环境变量占位符（不要把真实 .env 提交）
├── .rules/               # 编码规范与构建检查脚本
├── docs/
│   └── prd.md            # 完整产品需求文档
├── public/               # 静态资源（favicon / 错误页 SVG）
├── src/
│   ├── components/       # 通用 UI + 业务组件
│   │   ├── common/       # PageMeta / ProtectedRoute 等
│   │   ├── layouts/      # AppLayout / AppFooter
│   │   └── ui/           # shadcn/ui 原子组件
│   ├── contexts/         # AuthContext
│   ├── db/               # Supabase 客户端
│   ├── hooks/            # use-debounce / use-supabase-upload 等
│   ├── pages/
│   │   ├── patient/      # 患者端页面
│   │   ├── doctor/       # 医生端页面
│   │   └── admin/        # 管理员端页面
│   ├── services/api.ts   # API 客户端
│   ├── types/            # 全局 TS 类型
│   └── routes.tsx        # 路由配置（含角色守卫）
├── supabase/
│   ├── functions/
│   │   └── ai-auto-review/index.ts   # AI 预约自动审核 Edge Function
│   └── migrations/       # 4 个数据库迁移
│       ├── 00001_init_hospital_schema.sql
│       ├── 00002_auth_trigger_and_users.sql
│       ├── 00003_seed_12_doctors.sql
│       └── 00004_add_is_ai_to_doctors.sql
└── tailwind.config.js
```

## 🚀 本地开发

### 环境要求

- **Node.js** ≥ 20
- **pnpm** ≥ 9 (推荐) 或 npm ≥ 10

### 步骤

```bash
# 1. 克隆仓库
git clone https://github.com/yandy1234/hospital-booking-system.git
cd hospital-booking-system

# 2. 安装依赖
pnpm install   # 或 npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 填入你自己的 Supabase URL 和 anon key

# 4. 部署数据库
#   - 登录 Supabase 控制台
#   - 在 SQL Editor 依次执行 supabase/migrations/00001 ~ 00004
#   - 或用 supabase CLI: supabase db push

# 5. 部署 Edge Function（可选，仅 AI 审核需要）
supabase functions deploy ai-auto-review

# 6. 启动开发服务器
pnpm dev
```

### Supabase 项目初始化

1. 在 [supabase.com](https://supabase.com/dashboard) 创建新项目
2. 复制 Project URL 和 `anon` key 到 `.env`
3. 在 SQL Editor 中按顺序执行 `supabase/migrations/0000*.sql`
4. （可选）开启 Email 注册：在 Authentication → Providers 中配置

## 🔐 安全说明

> ⚠️ **本仓库不包含任何线上凭证**

- `.env` 已在 `.gitignore` 中被忽略，**绝对不要**提交真实密钥
- 提交时只提供 `.env.example` 作为模板
- Supabase anon key 设计为可公开，但建议配合 RLS（行级安全）策略使用

## 📦 主要功能模块

| 模块 | 路径 | 说明 |
|------|------|------|
| 角色守卫 | `src/components/common/ProtectedRoute.tsx` | 根据 user_role 路由分发 |
| 患者预约 | `src/pages/patient/AppointmentsPage.tsx` | 预约查询/取消 |
| 医生排班 | `src/pages/doctor/SchedulesPage.tsx` | 时段设置与容量管理 |
| AI 审核 | `supabase/functions/ai-auto-review/index.ts` | 收到预约后自动调用 |
| 数据统计 | `src/pages/admin/StatisticsPage.tsx` | 管理员仪表盘 |

## 📝 路线图

- [ ] 微信扫码登录
- [ ] 就诊提醒短信
- [ ] 在线问诊（视频通话）
- [ ] 电子处方
- [ ] 医保支付集成

## 📄 许可

仅供学习与作品集展示使用。
