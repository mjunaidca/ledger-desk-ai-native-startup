-- Made by Better Auth's own migration plan (better-auth and sso 1.7.30) over step 20's, 21's and 24's tables. Never edit by hand: test/native/auth-postgres.node.ts checks it.
create table "ssoTie" ("id" text not null primary key, "userId" text not null unique references "user" ("id") on delete cascade, "organizationId" text not null);

create table "ssoOnly" ("id" text not null primary key, "providerId" text not null unique);

create table "ssoProvider" ("id" text not null primary key, "issuer" text not null, "oidcConfig" text, "samlConfig" text, "userId" text not null references "user" ("id") on delete cascade, "providerId" text not null unique, "organizationId" text, "domain" text not null, "domainVerified" boolean);
