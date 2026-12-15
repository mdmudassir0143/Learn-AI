import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 47,
  title: "Running a managed PostgreSQL database",
  skill: "AWS",
  topics: [
    {
      short: "Create a small RDS database",
      head: "RDS runs PostgreSQL for you: updates, backups and disks are AWS's job",
      concept: [
        "Amazon RDS gives you a PostgreSQL server without managing the machine. For this project choose the smallest sensible setup: PostgreSQL 17, a db.t4g.micro instance, 20 GB of gp3 storage, one Availability Zone, and Public access: No.",
        "Let RDS keep the master password in AWS Secrets Manager (\"Manage master credentials in AWS Secrets Manager\"). The secret is JSON with username, password, host, port and dbname, and your API reads it at startup instead of anyone typing the password anywhere.",
      ],
      why: "Running your own database server means patching, backups and disk space are on you, at 3 a.m. RDS handles them, and your API code doesn't change: it's still PostgreSQL.",
      whyCode: `DATABASE_URL → postgresql+psycopg://...@doc-api-db.abc123.ap-south-1.rds.amazonaws.com:5432/docs`,
      example: `aws rds create-db-instance \\
  --db-instance-identifier doc-api-db \\
  --engine postgres --engine-version 17 \\
  --db-instance-class db.t4g.micro \\
  --allocated-storage 20 --storage-type gp3 \\
  --master-username app --manage-master-user-password \\
  --db-name docs \\
  --no-publicly-accessible \\
  --backup-retention-period 7`,
      walk: [
        [[1], "Its name in your account."],
        [[2, 3, 4], "PostgreSQL 17 on the smallest general instance, with 20 GB."],
        [[5], "RDS makes a password and stores it in Secrets Manager."],
        [[7], "No address on the internet; only things inside your network can reach it."],
        [[8], "Keep a week of automatic backups."],
      ],
      realTitle: "reading the stored secret",
      real: "The secret is JSON. Your app reads it once at startup with boto3's Secrets Manager client.",
      realCode: `import json

secret_string = '{"username": "app", "password": "Xy7#p@ss/word", "engine": "postgres", "host": "doc-api-db.abc123.ap-south-1.rds.amazonaws.com", "port": 5432, "dbname": "docs"}'
secret = json.loads(secret_string)
print(secret["host"], secret["port"], secret["dbname"])`,
      realNote: "On AWS: boto3.client(\"secretsmanager\").get_secret_value(SecretId=...)[\"SecretString\"].",
      uses: ["The live database", "A staging copy", "Any app that outgrows one server"],
      slip: "You accept the Production template.",
      slipCode: `Template: Production
  Multi-AZ DB cluster, db.r6gd.xlarge, 3 instances
  Estimated monthly cost: several hundred dollars`,
      slipSee: "several hundred dollars",
      slipFix: "for learning, choose Dev/Test or Free tier and the smallest instance, single-AZ. Your budget alert from lesson 45 is the safety net, not the plan.",
      q: { ask: "Which setting keeps the database off the internet?", options: ["Public access: No", "Multi-AZ", "gp3 storage"], right: 0, why: "Only your network can reach it." },
      remember: "Small instance, single-AZ, not public, password managed in Secrets Manager.",
      link: { name: "AWS docs: creating a PostgreSQL DB instance", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html", time: "15 min" },
      checks: {
        real: { prints: "doc-api-db.abc123.ap-south-1.rds.amazonaws.com 5432 docs" },
      },
    },
    {
      short: "Limit who can connect",
      head: "A security group lets in only your API, on PostgreSQL's port",
      concept: [
        "A security group is a firewall around a resource. Its inbound rules say who can connect, on which port: a range of addresses in CIDR form, such as 203.0.113.7/32 for one address, or another security group, meaning anything that has that group.",
        "Give the database one inbound rule: port 5432, from the API's security group. Then only your containers can reach it. 0.0.0.0/0 means every address on the internet, and has no place on a database.",
      ],
      why: "Databases open to the internet are found by scanners within hours and attacked with password guesses. A closed port can't be guessed at.",
      whyCode: `Inbound: PostgreSQL 5432 from sg-api (doc-api's containers)`,
      example: `import ipaddress

rules = [
    {"port": 5432, "source": "sg-0api1234"},
    {"port": 5432, "source": "0.0.0.0/0"},
    {"port": 5432, "source": "203.0.113.7/32"},
]
for rule in rules:
    source = rule["source"]
    if source.startswith("sg-"):
        print(source, "only members of that security group")
    else:
        network = ipaddress.ip_network(source)
        print(source, f"{network.num_addresses:,} addresses")`,
      walk: [
        [[3], "The rule you want: from the API's security group."],
        [[4], "Every IPv4 address there is."],
        [[5], "One address, such as your home connection, for a short task."],
        [[11, 12], "ip_network counts how many addresses a CIDR range covers."],
      ],
      realTitle: "the rule from the command line",
      real: "Adding the database's one rule. Using the API's group as the source means it keeps working when containers get new addresses.",
      realCode: `aws ec2 authorize-security-group-ingress \\
  --group-id sg-0db5678 \\
  --protocol tcp --port 5432 \\
  --source-group sg-0api1234`,
      realNote: "sg-0db5678 is the database's group; sg-0api1234 is the API's.",
      uses: ["Databases", "Internal services", "Anything that shouldn't face the internet"],
      slip: "You open the port to everyone to connect from your laptop.",
      slipCode: `Inbound rule: PostgreSQL  TCP  5432  0.0.0.0/0
# and Public access: Yes`,
      slipSee: "0.0.0.0/0",
      slipFix: "that's the whole internet. Connect through your running API container instead (ECS Exec), or add your own address /32 for a few minutes and remove it straight after.",
      q: { ask: "What should the database's only inbound rule allow?", options: ["Port 5432 from the API's security group", "Port 5432 from 0.0.0.0/0", "All ports from your laptop"], right: 0, why: "Only the API needs it." },
      remember: "One rule: 5432 from the API's security group. Never 0.0.0.0/0 on a database.",
      checks: {
        example: { prints: "sg-0api1234 only members of that security group\n0.0.0.0/0 4,294,967,296 addresses\n203.0.113.7/32 1 addresses" },
      },
    },
    {
      short: "Backups",
      head: "Automatic backups and snapshots let you go back to an earlier moment",
      concept: [
        "With a backup retention period of 7 days, RDS backs up daily and keeps its logs, so you can restore to any second in that week: point-in-time recovery. A restore always creates a new database instance next to the old one; you then point the app at it.",
        "Take a manual snapshot before anything risky, such as a big migration. Snapshots stay until you delete them. When you delete the database, take a final snapshot, because the automatic backups go with it.",
      ],
      why: "Mistakes happen: a migration that drops a column, a script with a missing WHERE. A backup turns them into an hour's work instead of lost customer data.",
      whyCode: `aws rds create-db-snapshot --db-instance-identifier doc-api-db --db-snapshot-identifier before-migration-7`,
      example: `aws rds restore-db-instance-to-point-in-time \\
  --source-db-instance-identifier doc-api-db \\
  --target-db-instance-identifier doc-api-db-restored \\
  --restore-time 2026-03-01T09:55:00Z`,
      walk: [
        [[1], "The database to restore from."],
        [[2], "The new instance it creates."],
        [[3], "The moment just before the mistake, in UTC."],
      ],
      realTitle: "checking backups exist",
      real: "LatestRestorableTime should be within the last few minutes. If BackupRetentionPeriod is 0, there are no automatic backups at all.",
      realCode: `aws rds describe-db-instances --db-instance-identifier doc-api-db \\
  --query "DBInstances[0].[BackupRetentionPeriod, LatestRestorableTime]"
# [
#     7,
#     "2026-03-01T10:12:31+00:00"
# ]`,
      realNote: "--query picks fields out of the JSON answer.",
      uses: ["Bad migrations", "Accidental deletes", "Copying data for testing"],
      slip: "You delete the database without a final snapshot.",
      slipCode: `aws rds delete-db-instance --db-instance-identifier doc-api-db --skip-final-snapshot
# automatic backups are deleted with the instance`,
      slipSee: "automatic backups are deleted with the instance",
      slipFix: "unless you choose to keep them, the week of backups goes too. Use --final-db-snapshot-identifier doc-api-final instead.",
      q: { ask: "What does a point-in-time restore create?", options: ["A new database instance", "A file on your laptop", "A change to the old database"], right: 0, why: "Then you switch the app to it." },
      remember: "Retention of 7 days, a snapshot before risky changes, and a final snapshot before deleting.",
      link: { name: "AWS docs: backing up and restoring RDS", url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_CommonTasks.BackupRestore.html", time: "10 min" },
    },
  ],
  restText: "Your document API's data now has a home that patches, backs up and protects itself.",
  later: [
    { name: "Running the API next to it", why: "Containers in the same network.", when: "Lesson 48" },
    { name: "Migrations on deploy", why: "alembic upgrade head against RDS.", when: "Lesson 48" },
  ],
  skip: [
    { name: "Multi-AZ and read replicas", why: "For uptime and heavy reads; costly for learning." },
    { name: "Aurora", why: "AWS's own PostgreSQL-compatible engine; plain RDS is simpler." },
    { name: "Replication", why: "On week 7's skip list." },
  ],
  exercise: {
    kind: "code",
    title: "Connect to RDS safely",
    text: "Finish rds_url(secret), which builds a SQLAlchemy URL from the Secrets Manager JSON with the postgresql+psycopg driver and sslmode=require, keeping special characters in the password working. Then finish safe_rules(rules, api_group), which is True only if every rule is for port 5432 from api_group.",
    file: "rds.py",
    packages: ["sqlalchemy"],
    starter: `from sqlalchemy import URL, make_url

def rds_url(secret):
    return f"postgresql://{secret['username']}:{secret['password']}@{secret['host']}/{secret['dbname']}"

def safe_rules(rules, api_group):
    return True

secret = {"username": "app", "password": "Xy7#p@ss/word", "host": "doc-api-db.abc123.ap-south-1.rds.amazonaws.com", "port": 5432, "dbname": "docs"}
print(rds_url(secret))
`,
    answer: `from sqlalchemy import URL, make_url

def rds_url(secret):
    return URL.create(
        "postgresql+psycopg",
        username=secret["username"],
        password=secret["password"],
        host=secret["host"],
        port=secret["port"],
        database=secret["dbname"],
        query={"sslmode": "require"},
    )

def safe_rules(rules, api_group):
    return all(rule["port"] == 5432 and rule["source"] == api_group for rule in rules)

secret = {"username": "app", "password": "Xy7#p@ss/word", "host": "doc-api-db.abc123.ap-south-1.rds.amazonaws.com", "port": 5432, "dbname": "docs"}
print(rds_url(secret))
`,
    hints: [
      "URL.create(\"postgresql+psycopg\", username=..., password=..., host=..., port=..., database=..., query={\"sslmode\": \"require\"}) encodes the password for you.",
      "Printing a URL object hides the password as ***.",
      "safe_rules: all(rule[\"port\"] == 5432 and rule[\"source\"] == api_group for rule in rules)",
    ],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Use the postgresql+psycopg driver, with the host, port 5432 and database docs.", test: "(lambda u: u.drivername == 'postgresql+psycopg' and u.host == secret['host'] and u.port == 5432 and u.database == 'docs')(make_url(rds_url(secret)) if isinstance(rds_url(secret), str) else rds_url(secret))" },
      { say: "The password Xy7#p@ss/word must survive: build the URL with URL.create, which encodes it.", test: "(lambda u: u.password == 'Xy7#p@ss/word' and u.username == 'app')(make_url(rds_url(secret).render_as_string(hide_password=False)) if not isinstance(rds_url(secret), str) else make_url(rds_url(secret)))" },
      { say: "Add sslmode=require, so the connection is encrypted.", test: "(make_url(rds_url(secret)) if isinstance(rds_url(secret), str) else rds_url(secret)).query.get('sslmode') == 'require'" },
      { say: "Printing the URL must not show the password.", test: "'Xy7' not in out" },
      { say: "safe_rules should accept only port 5432 from the API's group.", test: "safe_rules([{'port': 5432, 'source': 'sg-api'}], 'sg-api') and not safe_rules([{'port': 5432, 'source': 'sg-api'}, {'port': 5432, 'source': '0.0.0.0/0'}], 'sg-api') and not safe_rules([{'port': 22, 'source': 'sg-api'}], 'sg-api')" },
    ] }],
  },
  build: {
    title: "A PostgreSQL database on RDS",
    text: "Create doc-api's live database on RDS, closed to the internet, with backups on.",
    needsComputer: true,
    steps: "aws rds create-db-instance ... --profile doc-api-admin   # as in the lesson\naws rds describe-db-instances --db-instance-identifier doc-api-db --query \"DBInstances[0].DBInstanceStatus\" --profile doc-api-admin",
    tasks: [
      "Check your budget alert is set, then create a db.t4g.micro PostgreSQL 17 instance with the password managed in Secrets Manager",
      "Make sure Public access is No and its security group has no 0.0.0.0/0 rule",
      "Check backups: retention of 7 days and a LatestRestorableTime",
      "Take a manual snapshot called first-snapshot",
      "Add rds_url to doc-api's settings, then commit and push",
    ],
    proof: { label: "Paste the output of describe-db-instances for status, public access and backup retention", help: "Use --query \"DBInstances[0].[DBInstanceStatus, PubliclyAccessible, BackupRetentionPeriod]\"." },
  },
  check: [
    { ask: "Why build the URL with URL.create rather than an f-string?", options: ["It encodes special characters in the password", "It's faster", "f-strings can't hold URLs"], right: 0, why: "A @ or / in a password breaks an f-string URL." },
    { ask: "What does sslmode=require do?", options: ["Encrypts the connection to the database", "Requires a password", "Makes backups"], right: 0, why: "Data in transit is protected." },
  ],
  explain: "Explain how your API will find, reach and log in to the RDS database, and what stops anyone else doing the same.",
  practice: [
    { ask: "What does 0.0.0.0/0 mean in a security group?", options: ["Every IPv4 address", "No addresses", "Only AWS"], right: 0, why: "Never on a database." },
    { ask: "Where does RDS keep the managed master password?", options: ["AWS Secrets Manager", "In the instance name", "In your code"], right: 0, why: "Read it at startup." },
    { ask: "What should you take before a risky migration?", options: ["A manual snapshot", "A screenshot", "Nothing; backups are automatic"], right: 0, why: "It stays until you delete it." },
  ],
};
