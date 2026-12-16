-- Made by Better Auth's own migration plan (better-auth, mcp and cimd 1.7.30) over step 20's and 21's tables. Never edit by hand: test/native/auth-postgres.node.ts checks it.
create table "reviewerCheck" ("id" text not null primary key, "memberId" text not null unique, "userId" text not null, "confirmedBy" text not null, "confirmedAt" timestamptz not null);

create table "rateLimit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);
