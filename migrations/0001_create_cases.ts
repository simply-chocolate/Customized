import type { Knex } from "knex";

// A Custom Branding case, created from the seller's brief (shared/brief.ts).
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    create table cases (
      id integer generated always as identity primary key,
      customer_name text not null,
      product text not null,
      quantity integer not null,
      packaging text not null,
      delivery_date date not null,
      status text not null default 'draft',
      created_at timestamptz not null default now()
    );
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`drop table if exists cases;`);
}
