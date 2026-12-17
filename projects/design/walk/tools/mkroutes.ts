import { writeFileSync } from 'node:fs';
const R = '/githost/githost', P = '/githost/program';
const r: [string, string][] = [
 ['home','/'],['standing-gh',R+'/standing'],['standing-prog',P+'/standing'],
 ['agents','/agents'],['agents-stopped','/agents/stopped'],['agents-tree','/agents/tree'],['org-agents','/orgs/githost/agents'],
 ['agent-backpage','/agents/githost/back-page'],['agent-designhead','/agents/githost/design-head'],['agent-retired-chk','/agents/githost/chk-a'],
 ['session-backpage','/agents/githost/back-page/sessions/60fc96e186e7c356d7da'],['session-designhead','/agents/githost/design-head/sessions/2a9b15d2344296e4ccd1'],
 ['issue-prog393',P+'/issues/393'],['issue-gh77',R+'/issues/77'],['issue-gh89',R+'/issues/89'],['issues-gh',R+'/issues'],['issues-prog',P+'/issues'],['issue-new',R+'/issues/new'],
 ['pulls-gh',R+'/pulls'],['pull-87',R+'/pull/87'],['pull-87-files',R+'/pull/87/files'],['pull-87-commits',R+'/pull/87/commits'],['pull-83',R+'/pull/83'],
 ['reviews-gh',R+'/reviews'],['board-gh',R+'/board/'],['record-prog',P+'/record/'],['log-gh',R+'/log'],['log-removals',R+'/log/removals'],['queue-main',R+'/queue/main'],['people-gh',R+'/people'],['invitations-gh',R+'/invitations'],
 ['repo-gh',R],['repo-prog',P],['tree-gh',R+'/tree'],['blob-readme',R+'/blob?path=README.md'],['blame-readme',R+'/blame?path=README.md'],['branches',R+'/branches'],['commits',R+'/commits'],
 ['commit-e44f',R+'/commit/a0f50309e43fa75c884cf12e8f10bdd385931578'],['compare',R+'/compare?base=main'],['releases',R+'/releases'],['tags',R+'/tags'],['repo-search',R+'/search?q=standing'],
 ['actions',R+'/actions'],['run-750',R+'/actions/runs/750'],
 ['projects-gh',R+'/projects'],['projects-prog',P+'/projects'],
 ['settings-repo',R+'/settings'],['settings-access',R+'/settings/access'],['settings-actions',R+'/settings/actions'],['settings-branches',R+'/settings/branches'],['settings-keys',R+'/settings/keys'],['settings-keys-new',R+'/settings/keys/new'],['settings-mirror',R+'/settings/mirror'],
 ['activity','/activity'],['pulls','/pulls'],['repos','/repos'],['reviews','/reviews'],['notifications','/notifications'],['notifications-new','/notifications/new'],['search','/search?q=standing'],
 ['org','/githost'],['orgs','/orgs'],['org-people','/orgs/githost/people'],['org-teams','/orgs/githost/teams'],['org-new','/organizations/new'],['profile-walker','/-/profile/githost/walker'],['profile-c9r','/c9r'],
 ['org-settings','/orgs/githost/settings'],['org-audit','/orgs/githost/settings/audit-log'],['org-issue-types','/orgs/githost/settings/issue-types'],['org-repos','/orgs/githost/settings/repositories'],['org-runners','/orgs/githost/settings/runners'],
 ['settings','/settings'],['settings-agents','/settings/agents'],['settings-billing','/settings/billing'],['settings-connections','/settings/connections'],['settings-instance-signin','/settings/instance/sign-in'],['settings-notifications','/settings/notifications'],['settings-plan','/settings/plan'],['settings-profile','/settings/profile'],['settings-repositories','/settings/repositories'],['settings-runners','/settings/runners'],['settings-signin','/settings/sign-in'],['settings-tokens','/settings/tokens'],['settings-tokens-ending','/settings/tokens/ending'],['settings-watching','/settings/watching'],
 ['new-repo','/new'],['connect','/connect'],['join','/join'],['device','/login/device'],['nf404','/no-such-page-walker'],['p404','/404'],['p429','/429'],['p500','/500'],['docs-missing','/-/docs-missing'],
 ['front','/-/front'],['ui','/-/ui'],['changelog','/changelog'],['docs','/docs'],['docs-search','/docs/search?q=agent'],['features','/features'],['pricing','/pricing'],
];
writeFileSync(process.argv[2], JSON.stringify(r.map(([name, path]) => ({ name, path }))));
console.log(r.length);
