import type { Lesson } from "@/lib/types";
import { IAM_FILES } from "../aws";

const files = IAM_FILES;

export const lesson: Lesson = {
  n: 45,
  title: "AWS accounts, IAM and a budget alert",
  skill: "AWS",
  topics: [
    {
      short: "Root user or IAM user",
      head: "The root user is for setup only; day-to-day work uses an identity with limited rights",
      concept: [
        "The email you sign up with is the root user: it can do anything, including closing the account and changing billing, and its rights can't be limited. Turn on MFA (a second factor, such as an authenticator app) for it straight away, then stop using it.",
        "For everyday work, create an admin identity in IAM Identity Center, AWS's recommended way, or as an IAM user, and sign in with that. Programs get their own identities later, with only the rights they need. On the command line, aws configure sso connects the AWS CLI to your Identity Center user without storing long-lived keys.",
      ],
      why: "If root credentials leak, the attacker owns the account and your bill. Keeping root locked away with MFA removes the worst case.",
      whyCode: `Root user: MFA on, then only for billing and account settings`,
      example: `aws configure sso
# SSO start URL: https://d-1234567890.awsapps.com/start
# SSO region: ap-south-1
# ... a browser opens to approve, then:
aws sts get-caller-identity --profile doc-api-admin`,
      walk: [
        [[0], "Connect the CLI to your Identity Center user."],
        [[1, 2], "The sign-in address and region from Identity Center's dashboard. ap-south-1 is Mumbai."],
        [[4], "Asks AWS who you are; it should show your admin user, not root."],
      ],
      realTitle: "what get-caller-identity prints",
      real: "Run this whenever you're unsure which account and identity a command will use. The Arn says it all.",
      realCode: `{
    "UserId": "AROAEXAMPLEID:you@example.com",
    "Account": "123456789012",
    "Arn": "arn:aws:sts::123456789012:assumed-role/AWSReservedSSO_AdministratorAccess_abc/you@example.com"
}`,
      realNote: "If the Arn ends in :root, you're signed in as root: stop and switch.",
      uses: ["Signing in to the console", "The AWS CLI", "Giving a teammate access"],
      slip: "You create access keys for the root user.",
      slipCode: `aws configure
# AWS Access Key ID: AKIA... (made on the root user's Security credentials page)`,
      slipSee: "made on the root user's Security credentials page",
      slipFix: "root keys can do anything and can't be limited. Delete them, and use aws configure sso with your Identity Center user.",
      q: { ask: "What should you use the root user for?", options: ["Account and billing setup only", "Everyday work", "Running your app"], right: 0, why: "Its rights can't be limited." },
      remember: "MFA on root, then put it away. An admin identity for you, limited ones for programs.",
      link: { name: "AWS docs: root user best practices", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html", time: "10 min" },
    },
    {
      short: "Least access",
      head: "A policy lists exactly which actions are allowed on which resources; everything else is denied",
      concept: [
        "An IAM policy is JSON with a list of statements. Each has an Effect (Allow or Deny), Actions such as s3:GetObject, and Resources named by ARN, Amazon Resource Name, such as arn:aws:s3:::doc-api-files/*. * matches anything.",
        "AWS starts from deny: a request is allowed only if some statement allows it, and an explicit Deny always wins. Least access means giving each identity only the actions and resources it needs. Your API needs to read and write files in one bucket, not delete buckets or create users.",
      ],
      why: "If your server is ever compromised, the attacker gets exactly its rights. With least access that's one bucket's files, not your whole AWS account.",
      whyCode: `{"Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::doc-api-files/*"}`,
      example: `from iam import allowed

policy = {
    "Version": "2012-10-17",
    "Statement": [
        {"Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject"], "Resource": "arn:aws:s3:::doc-api-files/*"},
    ],
}
print(allowed(policy, "s3:GetObject", "arn:aws:s3:::doc-api-files/users/1/rent.pdf"))
print(allowed(policy, "s3:DeleteObject", "arn:aws:s3:::doc-api-files/users/1/rent.pdf"))
print(allowed(policy, "s3:GetObject", "arn:aws:s3:::another-bucket/secret.pdf"))`,
      walk: [
        [[0], "iam.py checks policies with AWS's rules, since this page can't reach AWS."],
        [[3], "The version of the policy language; always this date."],
        [[5], "Read and write objects, in this bucket only."],
        [[8, 9, 10], "Allowed; not allowed because the action isn't listed; not allowed because the bucket isn't."],
      ],
      realTitle: "a Deny that wins",
      real: "A Deny statement overrides any Allow, which makes guard rails possible: allow the bucket, but never deletes in its archive folder.",
      realCode: `from iam import allowed

policy = {"Statement": [
    {"Effect": "Allow", "Action": "s3:*", "Resource": "arn:aws:s3:::doc-api-files/*"},
    {"Effect": "Deny", "Action": "s3:DeleteObject", "Resource": "arn:aws:s3:::doc-api-files/archive/*"},
]}
print(allowed(policy, "s3:DeleteObject", "arn:aws:s3:::doc-api-files/tmp/a.pdf"))
print(allowed(policy, "s3:DeleteObject", "arn:aws:s3:::doc-api-files/archive/a.pdf"))`,
      realNote: "s3:* is all S3 actions; fine for a demo, too much for a real app.",
      uses: ["Your API's server", "CI deploying the app", "A teammate's access"],
      slip: "You allow everything to get it working.",
      slipCode: `from iam import allowed

policy = {"Statement": [{"Effect": "Allow", "Action": "*", "Resource": "*"}]}
print(allowed(policy, "iam:CreateUser", "arn:aws:iam::123456789012:user/attacker"))`,
      slipSee: "True",
      slipFix: "this lets a compromised server create its own admin users. List only the actions and resources the app uses.",
      q: { ask: "A request matches no statement in the policy. What happens?", options: ["It's denied", "It's allowed", "AWS asks the root user"], right: 0, why: "Deny by default." },
      remember: "Effect, Action, Resource. Deny by default, explicit Deny wins, and list only what's needed.",
      link: { name: "AWS docs: policies and permissions in IAM", url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies.html", time: "15 min: read up to Identity-based policies" },
      checks: {
        example: { files, prints: "True\nFalse\nFalse" },
        real: { files, prints: "True\nFalse" },
        slip: { files, prints: "True" },
      },
    },
    {
      short: "Set a budget alert first",
      head: "Before creating anything, set a budget that emails you when spending passes a small amount",
      concept: [
        "AWS bills by use, and it's easy to leave something running: a database, a load balancer, a NAT gateway. New accounts get free credits or a free tier for a while, but a mistake can still cost money once they run out.",
        "In Billing and Cost Management, Budgets, create a monthly cost budget of a few dollars with email alerts at 80% and 100%, or use the zero-spend template, which emails you as soon as anything costs money. Do this before creating any other resource, and delete what you're not using at the end of each session.",
      ],
      why: "A forgotten resource can cost more in a month than this whole course. A budget alert turns a surprise bill into an email the same day.",
      whyCode: `Budget: $5 a month, alerts at $4 and $5`,
      example: `aws budgets create-budget --account-id 123456789012 \\
  --budget '{"BudgetName": "monthly-5", "BudgetLimit": {"Amount": "5", "Unit": "USD"}, "TimeUnit": "MONTHLY", "BudgetType": "COST"}' \\
  --notifications-with-subscribers '[{"Notification": {"NotificationType": "ACTUAL", "ComparisonOperator": "GREATER_THAN", "Threshold": 80, "ThresholdType": "PERCENTAGE"}, "Subscribers": [{"SubscriptionType": "EMAIL", "Address": "you@example.com"}]}]'`,
      walk: [
        [[0], "Create a budget in your account."],
        [[1], "Five dollars, every month, counting cost."],
        [[2], "Email when actual spend passes 80% of it."],
      ],
      realTitle: "checking what's costing money",
      real: "Cost Explorer shows spend by service. From the CLI, this asks for the current month, grouped by service.",
      realCode: `aws ce get-cost-and-usage \\
  --time-period Start=2026-03-01,End=2026-03-31 \\
  --granularity MONTHLY --metrics UnblendedCost \\
  --group-by Type=DIMENSION,Key=SERVICE`,
      realNote: "Costs can take up to a day to appear.",
      uses: ["Every new AWS account", "Learning and experiments", "Side projects"],
      slip: "You set the budget after building.",
      slipCode: `Day 1: create database, load balancer, containers
Day 2: forget about them
Day 31: bill: $46.80`,
      slipSee: "$46.80",
      slipFix: "a budget created on day 1 would have emailed you on day 2. Create it before anything else.",
      q: { ask: "When should you create a budget alert?", options: ["Before creating any resources", "After the first bill", "Only for big projects"], right: 0, why: "It catches mistakes early." },
      remember: "Budget alert first, MFA on root, and delete what you're not using.",
      link: { name: "AWS docs: creating a budget", url: "https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-create.html", time: "5 min" },
    },
  ],
  restText: "A safe account is the base for everything this week: limited access, MFA and a budget alert.",
  later: [
    { name: "A bucket for files", why: "The policy you write now, used for real.", when: "Lesson 46" },
    { name: "Roles for running containers", why: "The server's own identity.", when: "Lesson 48" },
  ],
  skip: [
    { name: "AWS Organizations and many accounts", why: "One account is fine for learning." },
    { name: "Policy conditions", why: "Limits by IP, time or tag; useful later." },
    { name: "AWS certification topics", why: "On this week's skip list." },
  ],
  exercise: {
    kind: "code",
    title: "A least-access policy for the API's files",
    text: "Write POLICY for doc-api's server. It may read, write and delete objects in the doc-api-files bucket, and list that bucket. Nothing else: no other bucket, no deleting the bucket, no IAM. Don't use \"*\" as an action.",
    file: "policy.py",
    files,
    starter: `from iam import allowed

POLICY = {
    "Version": "2012-10-17",
    "Statement": [
        {"Effect": "Allow", "Action": "*", "Resource": "*"},
    ],
}

print(allowed(POLICY, "s3:PutObject", "arn:aws:s3:::doc-api-files/users/1/rent.pdf"))
`,
    answer: `from iam import allowed

POLICY = {
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
            "Resource": "arn:aws:s3:::doc-api-files/*",
        },
        {
            "Effect": "Allow",
            "Action": "s3:ListBucket",
            "Resource": "arn:aws:s3:::doc-api-files",
        },
    ],
}

print(allowed(POLICY, "s3:PutObject", "arn:aws:s3:::doc-api-files/users/1/rent.pdf"))
`,
    hints: [
      "Objects are arn:aws:s3:::doc-api-files/*; the bucket itself is arn:aws:s3:::doc-api-files, without /*.",
      "One statement allows s3:GetObject, s3:PutObject and s3:DeleteObject on the objects.",
      "A second statement allows s3:ListBucket on the bucket.",
    ],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Allow reading, writing and deleting objects in doc-api-files.", test: "all(allowed(POLICY, a, 'arn:aws:s3:::doc-api-files/users/1/rent.pdf') for a in ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'])" },
      { say: "Allow listing the bucket: s3:ListBucket on arn:aws:s3:::doc-api-files, with no /*.", test: "allowed(POLICY, 's3:ListBucket', 'arn:aws:s3:::doc-api-files')" },
      { say: "Other buckets must be denied.", test: "not allowed(POLICY, 's3:GetObject', 'arn:aws:s3:::another-bucket/a.pdf') and not allowed(POLICY, 's3:ListBucket', 'arn:aws:s3:::another-bucket')" },
      { say: "Deleting the bucket itself must be denied.", test: "not allowed(POLICY, 's3:DeleteBucket', 'arn:aws:s3:::doc-api-files')" },
      { say: "IAM actions, such as creating users, must be denied.", test: "not allowed(POLICY, 'iam:CreateUser', 'arn:aws:iam::123456789012:user/x')" },
      { say: "Don't use \"*\" or \"s3:*\" as an action: list the actions.", test: "all(a not in ('*', 's3:*') for s in POLICY['Statement'] for a in (s['Action'] if isinstance(s['Action'], list) else [s['Action']]))" },
    ] }],
  },
  build: {
    title: "Set up your AWS account safely",
    text: "Create or secure your AWS account before deploying anything in this week's lessons.",
    needsComputer: true,
    steps: "# install the AWS CLI from aws.amazon.com/cli\naws configure sso\naws sts get-caller-identity --profile doc-api-admin",
    tasks: [
      "Turn on MFA for the root user",
      "Create a monthly budget of $5 with email alerts at 80% and 100%",
      "Enable IAM Identity Center and create an admin user for yourself, with MFA",
      "Install the AWS CLI, run aws configure sso, and check get-caller-identity doesn't show root",
      "Save this lesson's policy as infra/s3-policy.json in doc-api, then commit and push",
    ],
    proof: { label: "Paste the Arn from get-caller-identity", help: "Replace the account number with xxxx if you like." },
  },
  check: [
    { ask: "Why is \"Action\": \"*\" dangerous for your server's policy?", options: ["A compromised server could do anything in the account", "It's slower", "AWS rejects it"], right: 0, why: "Give only what's needed." },
    { ask: "Which ARN means every object in a bucket?", options: ["arn:aws:s3:::doc-api-files/*", "arn:aws:s3:::doc-api-files", "arn:aws:s3:::*"], right: 0, why: "Without /* it's the bucket itself." },
  ],
  explain: "Explain how your AWS account is protected: the root user, your own access, your app's access, and the budget.",
  practice: [
    { ask: "What wins when an Allow and a Deny both match?", options: ["The Deny", "The Allow", "The first statement"], right: 0, why: "An explicit Deny always wins." },
    { ask: "What does MFA add to the root user?", options: ["A second factor beyond the password", "More permissions", "A budget"], right: 0, why: "A stolen password isn't enough." },
    { ask: "What does aws sts get-caller-identity show?", options: ["Which identity your commands use", "Your bill", "Your buckets"], right: 0, why: "Check before running anything." },
  ],
};
