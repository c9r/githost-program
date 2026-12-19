// Database Projects for the seeded team (githost's scripts/demo-team.ts): seven in harbor, one of them
// closed and two public, two linked to harbor/host, and one of mara's own. It makes only what isn't
// there yet, by title, so it can run again.
//
//   SESSION=$(node <githost>/scripts/demo-signin.ts http://127.0.0.1:8823) node seed-projects.ts http://127.0.0.1:8823
//
// SESSION is mara's session, which is also a bearer for the API.
export {};

const base = process.argv[2] ?? "http://127.0.0.1:8823";
const session = (process.env["SESSION"] ?? "")
  .replace(/^githost_session=/, "")
  .trim();
if (session === "")
  throw new Error("SESSION is empty: see the top of this file");

interface Project {
  readonly title: string;
  readonly about: string;
  readonly public?: boolean;
  readonly closed?: boolean;
  readonly linked?: boolean;
}

const HARBOR: readonly Project[] = [
  {
    title: "Object floor",
    about: "The rebuild's storage, from packs to refs",
    closed: true,
  },
  { title: "Bug triage", about: "" },
  {
    title: "Hosted runners",
    about: "Agents in githost's own containers, and what each run costs",
  },
  {
    title: "Docs refresh",
    about: "Every page a new user reads in their first hour",
    public: true,
  },
  {
    title: "Secrets and saved keys",
    about: "Agents use a key they never see",
    linked: true,
  },
  {
    title: "Pack maintenance",
    about: "A push rebuilds only the roots it touches",
  },
  {
    title: "Agents pages",
    about: "Who is doing what, what's ready, and what it costs",
    public: true,
    linked: true,
  },
];
const MARA: readonly Project[] = [
  { title: "Reading list", about: "Papers on pack files and delta search" },
];

async function gql<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const r = await fetch(`${base}/api/graphql`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${session}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(30_000),
  });
  const j = (await r.json()) as { data?: T | null; errors?: unknown };
  if (j.errors !== undefined || j.data === undefined || j.data === null)
    throw new Error(`${String(r.status)} ${JSON.stringify(j.errors)}`);
  return j.data;
}

interface Owner {
  readonly id: string;
  readonly projectsV2: { readonly nodes: readonly { title: string }[] };
}
const there = await gql<{
  organization: Owner;
  viewer: Owner;
  repository: { id: string };
}>(
  'query{organization(login:"harbor"){id projectsV2(first:100){nodes{title}}} viewer{id projectsV2(first:100){nodes{title}}} repository(owner:"harbor",name:"host"){id}}',
);

async function make(owner: Owner, p: Project): Promise<void> {
  if (owner.projectsV2.nodes.some((n) => n.title === p.title)) {
    console.log(`already there: ${p.title}`);
    return;
  }
  const { createProjectV2 } = await gql<{
    createProjectV2: { projectV2: { id: string; number: number } };
  }>(
    "mutation($i:CreateProjectV2Input!){createProjectV2(input:$i){projectV2{id number}}}",
    { i: { ownerId: owner.id, title: p.title } },
  );
  const { id, number } = createProjectV2.projectV2;
  if (p.linked === true)
    await gql(
      "mutation($i:LinkProjectV2ToRepositoryInput!){linkProjectV2ToRepository(input:$i){repository{id}}}",
      { i: { projectId: id, repositoryId: there.repository.id } },
    );
  await gql(
    "mutation($i:UpdateProjectV2Input!){updateProjectV2(input:$i){projectV2{id}}}",
    {
      i: {
        projectId: id,
        shortDescription: p.about,
        public: p.public === true,
        closed: p.closed === true,
      },
    },
  );
  console.log(`made #${String(number)} ${p.title}`);
}

// In order, so the last is the newest and the most recently updated.
for (const p of HARBOR) await make(there.organization, p);
for (const p of MARA) await make(there.viewer, p);
