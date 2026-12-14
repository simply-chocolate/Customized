import type { Knex } from "knex";

// One row per login. token_hash is the SHA-256 of the cookie's token, so a leaked
// database dump can't be used as live logins (like SCP).
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create table sessions (
      token_hash text primary key,
      user_id integer not null references users (id) on delete cascade,
      expires_at timestamptz not null,
      created_at timestamptz not null default now()
    );
    create index sessions_user_id on sessions (user_id);
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`drop table if exists sessions;`);
}
