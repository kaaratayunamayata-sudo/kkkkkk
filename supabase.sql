create table public.responses (
  id bigint generated always as identity primary key,
  a1 text not null, a2 text not null, a3 text not null, a4 text not null, a5 text not null,
  device text not null,
  created_at timestamptz not null default now()
);
-- 誰もデータベースに直接アクセスできないようにする（サーバー関数だけが読み書きできる）
alter table public.responses enable row level security;
