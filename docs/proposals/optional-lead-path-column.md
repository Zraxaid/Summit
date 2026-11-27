# Optional proposal: store the applicant's selected path

Status: **proposal only. Not executed. Not required.**

The application now has an optional "Which best describes you?" choice
(`new-to-insurance`, `licensed-agent`, `team-builder`, `not-sure`). The client
sends it as `path`. The server validates it against that list and includes it
in the operator notification email. It is **not** written to the database,
because the `leads` table has no column for it and the insert must keep
working against the existing schema.

If the owner wants the path stored with each row, a migration like the one
below could be reviewed and applied by someone with database access. After it
is applied, add `path: lead.path` to `toLeadRecord` in
`src/lib/lead/handler.ts` and update the unit test that asserts `path` is not
in the record.

```sql
-- Review before running. Nullable, so existing rows and older clients keep working.
alter table public.leads
  add column if not exists path text
  check (path is null or path in ('new-to-insurance', 'licensed-agent', 'team-builder', 'not-sure'));
```

Deploy order matters: apply the migration first, then deploy the code that
writes the column. Deploying the code first would make every insert fail.
