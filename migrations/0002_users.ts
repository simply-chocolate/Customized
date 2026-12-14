import type { Knex } from "knex";

// The app's own users (like SCP before SimplyOS). One role each: admin, seller or designer.
// Only a hash of the password is stored (server/lib/password.ts), never the password itself.
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create type user_role as enum ('admin', 'seller', 'designer');

    create table users (
      id integer generated always as identity primary key,
      username text not null,
      display_name text not null,
      password_hash text not null,
      role user_role not null,
      is_active boolean not null default true,
      created_at timestamptz not null default now()
    );
    create unique index users_username_unique on users (lower(username));
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`
    drop table if exists users;
    drop type if exists user_role;
  `);
}
