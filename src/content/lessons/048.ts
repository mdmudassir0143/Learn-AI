import type { Lesson } from "@/lib/types";

export const lesson: Lesson = {
  n: 48,
  title: "Deploying the container",
  skill: "AWS",
  topics: [
    {
      short: "Push an image to ECR",
      head: "ECR is a private registry in your AWS account; push the image there, tagged with its commit",
      concept: [
        "Amazon ECR stores Docker images for your account. Create a repository once, log Docker in to it, then build, tag and push. The image's full name is the registry address, the repository and a tag: 123456789012.dkr.ecr.ap-south-1.amazonaws.com/doc-api:4e1c2a9.",
        "Tag each image with the Git commit it was built from, not latest. Then you always know what's running, and rolling back means deploying the previous tag. Build for the platform you'll run on: --platform linux/amd64 for standard Fargate, which matters on Apple Silicon Macs.",
      ],
      why: "AWS can only run images it can pull, and a registry in your own account keeps your code private and close to where it runs.",
      whyCode: `docker push 123456789012.dkr.ecr.ap-south-1.amazonaws.com/doc-api:4e1c2a9`,
      example: `REGISTRY=123456789012.dkr.ecr.ap-south-1.amazonaws.com
TAG=$(git rev-parse --short HEAD)
aws ecr create-repository --repository-name doc-api
aws ecr get-login-password | docker login --username AWS --password-stdin $REGISTRY
docker build --platform linux/amd64 -t $REGISTRY/doc-api:$TAG .
docker push $REGISTRY/doc-api:$TAG`,
      walk: [
        [[0], "Your account's registry address in Mumbai."],
        [[1], "The short commit id, such as 4e1c2a9, as the tag."],
        [[2], "Once: make the repository."],
        [[3], "Log Docker in with a temporary password from AWS."],
        [[4, 5], "Build for Fargate's processor type, and push."],
      ],
      realTitle: "listing what's been pushed",
      real: "Each pushed tag stays until you delete it. A lifecycle policy can keep only the last 10 to save space.",
      realCode: `aws ecr describe-images --repository-name doc-api \\
  --query "sort_by(imageDetails, &imagePushedAt)[-3:].imageTags"
# [["9a0b3c1"], ["d71e002"], ["4e1c2a9"]]`,
      realNote: "The last three images, oldest first.",
      uses: ["Every deploy", "Rolling back", "Sharing images with CI"],
      slip: "You build on an Apple Silicon Mac without --platform.",
      slipCode: `docker build -t $REGISTRY/doc-api:$TAG .
docker push $REGISTRY/doc-api:$TAG
# the task stops at once; its log says:
# exec /usr/local/bin/fastapi: exec format error`,
      slipSee: "exec format error",
      slipFix: "the image was built for ARM, and Fargate ran it on x86. Build with --platform linux/amd64, or set the task's runtime platform to ARM64.",
      q: { ask: "Why tag images with the commit id instead of latest?", options: ["You know exactly what's running and can roll back", "latest isn't allowed", "It's shorter"], right: 0, why: "latest changes meaning on every push." },
      remember: "Create the repo, log in, build for linux/amd64, tag with the commit, push.",
      link: { name: "AWS docs: pushing a Docker image to ECR", url: "https://docs.aws.amazon.com/AmazonECR/latest/userguide/docker-push-ecr-image.html", time: "10 min" },
    },
    {
      short: "Run it on ECS Fargate",
      head: "A task definition says how to run the container; a service keeps it running",
      concept: [
        "Amazon ECS runs containers; Fargate means AWS provides the machines. A task definition describes the container: image, CPU and memory (0.25 vCPU and 512 MB is enough here), port 8000, logs and settings. A service runs a number of copies of it, desired count 1, and replaces any that stop.",
        "A task has two roles. The execution role is used by ECS to pull the image, read secrets and write logs. The task role is what your code gets: boto3 inside the container uses it automatically, so it gets lesson 45's S3 policy, and no access keys are needed anywhere.",
      ],
      why: "Your API runs the same container as on your laptop, restarted automatically if it crashes, without you managing a server.",
      whyCode: `aws ecs update-service --cluster doc-api --service api --force-new-deployment`,
      example: `{
  "family": "doc-api",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::123456789012:role/doc-api-execution",
  "taskRoleArn": "arn:aws:iam::123456789012:role/doc-api-task",
  "containerDefinitions": [{
    "name": "api",
    "image": "123456789012.dkr.ecr.ap-south-1.amazonaws.com/doc-api:4e1c2a9",
    "portMappings": [{"containerPort": 8000}],
    "essential": true
  }]
}`,
      walk: [
        [[1, 2, 3], "Runs on Fargate, with its own network address."],
        [[4, 5], "A quarter of a CPU and 512 MB."],
        [[6], "For ECS: pulling, secrets, logs."],
        [[7], "For your code: the S3 policy from lesson 45."],
        [[10, 11], "The pushed image, listening on 8000."],
      ],
      realTitle: "registering it and starting the service",
      real: "Register the definition, then create a service that runs one copy in your subnets, with a security group that lets in port 8000.",
      realCode: `aws ecs register-task-definition --cli-input-json file://task-definition.json
aws ecs create-cluster --cluster-name doc-api
aws ecs create-service --cluster doc-api --service-name api \\
  --task-definition doc-api --desired-count 1 --launch-type FARGATE \\
  --network-configuration "awsvpcConfiguration={subnets=[subnet-0abc],securityGroups=[sg-0api1234],assignPublicIp=ENABLED}"`,
      realNote: "sg-0api1234 is the API's group, the one the database's rule allows. A load balancer gives a fixed address and HTTPS; it costs extra, so it's optional for this project.",
      uses: ["Your API", "Background workers", "Scheduled jobs"],
      slip: "You give the S3 policy to the execution role.",
      slipCode: `# taskRoleArn missing; the S3 policy is on doc-api-execution
# from the API, uploading a file:
botocore.exceptions.NoCredentialsError: Unable to locate credentials`,
      slipSee: "Unable to locate credentials",
      slipFix: "the execution role is only for ECS itself. Your code gets the task role: set taskRoleArn and put the S3 policy there.",
      q: { ask: "Which role does boto3 inside your container use?", options: ["The task role", "The execution role", "The root user"], right: 0, why: "The execution role is for ECS." },
      remember: "Task definition: image, CPU, memory, port, two roles. Service: keep one running.",
      link: { name: "AWS docs: Fargate task definitions", url: "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html", time: "15 min" },
    },
    {
      short: "Pass secrets in safely",
      head: "List secrets by their ARN in the task definition; ECS reads them when the container starts",
      concept: [
        "Plain settings go under environment. Secrets go under secrets, by reference: {\"name\": \"SECRET_KEY\", \"valueFrom\": \"arn:aws:secretsmanager:...\"}. When the task starts, ECS reads the value with the execution role and sets it as an environment variable, so your code reads it with os.environ as before.",
        "The value never appears in the task definition, the console or the CLI's output. Store SECRET_KEY in Secrets Manager yourself, and pass the RDS secret from lesson 47 whole, as DB_SECRET, for rds_url to read.",
      ],
      why: "Anyone who can view a task definition can read its environment values: teammates, tools, logs of describe calls. Secrets by reference stay in the one place built to protect them.",
      whyCode: `"secrets": [{"name": "SECRET_KEY", "valueFrom": "arn:aws:secretsmanager:ap-south-1:123456789012:secret:doc-api/secret-key"}]`,
      example: `container = {
    "environment": [
        {"name": "BUCKET", "value": "doc-api-files-asha-2026"},
        {"name": "SECRET_KEY", "value": "1f7d0c9a8b..."},
    ],
    "secrets": [
        {"name": "DB_SECRET", "valueFrom": "arn:aws:secretsmanager:ap-south-1:123456789012:secret:rds!db-abc123"},
    ],
}
for item in container["environment"]:
    if any(word in item["name"] for word in ("SECRET", "PASSWORD", "KEY", "TOKEN")):
        print("Move to secrets:", item["name"])
print("By reference:", [s["name"] for s in container["secrets"]])`,
      walk: [
        [[2], "Not secret: fine as a plain value."],
        [[3], "A secret in plain sight: anyone who can view the task can read it."],
        [[5, 6, 7], "A secret by reference: only the ARN is stored."],
        [[9, 10, 11], "A quick review for names that look like secrets."],
      ],
      realTitle: "creating the secret",
      real: "Store SECRET_KEY once in Secrets Manager. The execution role needs secretsmanager:GetSecretValue on it.",
      realCode: `python -c "import secrets; print(secrets.token_urlsafe(32))" > /tmp/key
aws secretsmanager create-secret --name doc-api/secret-key --secret-string file:///tmp/key
rm /tmp/key`,
      realNote: "The command prints the secret's ARN to use in valueFrom.",
      uses: ["Token keys", "Database credentials", "Third-party API keys"],
      slip: "The execution role can't read the secret.",
      slipCode: `# the task stops before starting; the service's events say:
# ResourceInitializationError: unable to pull secrets or registry auth:
#   ... AccessDeniedException ... is not authorized to perform: secretsmanager:GetSecretValue`,
      slipSee: "is not authorized to perform: secretsmanager:GetSecretValue",
      slipFix: "add secretsmanager:GetSecretValue for those secrets' ARNs to the execution role, not the task role.",
      q: { ask: "Where should SECRET_KEY go in the task definition?", options: ["secrets, with valueFrom an ARN", "environment, with its value", "The image"], right: 0, why: "Only the reference is stored." },
      remember: "environment for plain settings; secrets with valueFrom for anything secret. The execution role reads them.",
      checks: {
        example: { prints: "Move to secrets: SECRET_KEY\nBy reference: ['DB_SECRET']" },
      },
    },
  ],
  restText: "Your document API now runs on AWS, from an image you built, with no secrets stored anywhere but the secret store.",
  later: [
    { name: "Logs and health checks", why: "Seeing it work, and knowing when it doesn't.", when: "Lesson 49" },
    { name: "Deploying from GitHub", why: "No more pushing from your laptop.", when: "Lesson 49" },
  ],
  skip: [
    { name: "EKS", why: "On this week's skip list." },
    { name: "Infrastructure as code (Terraform, CDK)", why: "Valuable next; the console and CLI teach what they automate." },
    { name: "Auto scaling", why: "One copy is enough for a demo." },
  ],
  exercise: {
    kind: "code",
    title: "A safe task definition",
    text: "Finish CONTAINER for the API. Use the ECR image tagged with the commit (not latest), port 8000, awslogs logging to /ecs/doc-api in ap-south-1, BUCKET as a plain setting, and SECRET_KEY and DB_SECRET as secrets by ARN. No secret values in environment.",
    file: "task.py",
    starter: `REGISTRY = "123456789012.dkr.ecr.ap-south-1.amazonaws.com"
COMMIT = "4e1c2a9"
SECRET_KEY_ARN = "arn:aws:secretsmanager:ap-south-1:123456789012:secret:doc-api/secret-key"
DB_SECRET_ARN = "arn:aws:secretsmanager:ap-south-1:123456789012:secret:rds!db-abc123"

CONTAINER = {
    "name": "api",
    "image": f"{REGISTRY}/doc-api:latest",
    "essential": True,
    "environment": [
        {"name": "BUCKET", "value": "doc-api-files-asha-2026"},
        {"name": "SECRET_KEY", "value": "1f7d0c9a8b2e4f6a1f7d0c9a8b2e4f6a"},
    ],
}

print(CONTAINER["image"])
`,
    answer: `REGISTRY = "123456789012.dkr.ecr.ap-south-1.amazonaws.com"
COMMIT = "4e1c2a9"
SECRET_KEY_ARN = "arn:aws:secretsmanager:ap-south-1:123456789012:secret:doc-api/secret-key"
DB_SECRET_ARN = "arn:aws:secretsmanager:ap-south-1:123456789012:secret:rds!db-abc123"

CONTAINER = {
    "name": "api",
    "image": f"{REGISTRY}/doc-api:{COMMIT}",
    "essential": True,
    "portMappings": [{"containerPort": 8000}],
    "environment": [
        {"name": "BUCKET", "value": "doc-api-files-asha-2026"},
    ],
    "secrets": [
        {"name": "SECRET_KEY", "valueFrom": SECRET_KEY_ARN},
        {"name": "DB_SECRET", "valueFrom": DB_SECRET_ARN},
    ],
    "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
            "awslogs-group": "/ecs/doc-api",
            "awslogs-region": "ap-south-1",
            "awslogs-stream-prefix": "api",
        },
    },
}

print(CONTAINER["image"])
`,
    hints: [
      "image: f\"{REGISTRY}/doc-api:{COMMIT}\", and portMappings: [{\"containerPort\": 8000}].",
      "Remove SECRET_KEY from environment; add \"secrets\": [{\"name\": \"SECRET_KEY\", \"valueFrom\": SECRET_KEY_ARN}, ... DB_SECRET ...].",
      "logConfiguration: {\"logDriver\": \"awslogs\", \"options\": {\"awslogs-group\": \"/ecs/doc-api\", \"awslogs-region\": \"ap-south-1\", \"awslogs-stream-prefix\": \"api\"}}",
    ],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "The image should be the ECR repository tagged with COMMIT, not latest.", test: "CONTAINER['image'] == REGISTRY + '/doc-api:' + COMMIT" },
      { say: "Map container port 8000.", test: "{'containerPort': 8000} in [{k: v for k, v in p.items() if k == 'containerPort'} for p in CONTAINER.get('portMappings', [])]" },
      { say: "Keep BUCKET as a plain setting in environment.", test: "{'name': 'BUCKET', 'value': 'doc-api-files-asha-2026'} in CONTAINER.get('environment', [])" },
      { say: "No secret values in environment: remove SECRET_KEY from it.", test: "all('SECRET' not in e['name'] for e in CONTAINER.get('environment', []))" },
      { say: "Pass SECRET_KEY and DB_SECRET under secrets, with valueFrom set to their ARNs.", test: "{s['name']: s['valueFrom'] for s in CONTAINER.get('secrets', [])} == {'SECRET_KEY': SECRET_KEY_ARN, 'DB_SECRET': DB_SECRET_ARN}" },
      { say: "Send logs to CloudWatch: logDriver awslogs, group /ecs/doc-api, region ap-south-1.", test: "(lambda c: c.get('logDriver') == 'awslogs' and c.get('options', {}).get('awslogs-group') == '/ecs/doc-api' and c.get('options', {}).get('awslogs-region') == 'ap-south-1')(CONTAINER.get('logConfiguration', {}))" },
    ] }],
  },
  build: {
    title: "Deploy doc-api to ECS Fargate",
    text: "Push your image to ECR and run it on Fargate, connected to RDS and S3, with secrets from Secrets Manager.",
    needsComputer: true,
    steps: "aws ecr create-repository --repository-name doc-api --profile doc-api-admin\naws ecs register-task-definition --cli-input-json file://infra/task-definition.json --profile doc-api-admin\naws ecs create-service ... --profile doc-api-admin",
    tasks: [
      "Push the image to ECR, tagged with the commit",
      "Create SECRET_KEY in Secrets Manager, an execution role that can read it and the RDS secret, and a task role with the S3 policy",
      "Write infra/task-definition.json from this exercise and register it",
      "Create the service with one task, run alembic upgrade head through start.sh, and open /docs on the task's public address",
      "Sign up with a test account and upload a synthetic document, then commit and push",
    ],
    proof: { label: "Paste the task's address and the response of GET /docs's openapi.json title", help: "From your browser." },
  },
  check: [
    { ask: "A task stops at once with exec format error. Why?", options: ["The image was built for a different processor", "The port is wrong", "The secret is missing"], right: 0, why: "Build with --platform linux/amd64." },
    { ask: "Which role needs secretsmanager:GetSecretValue for the secrets list?", options: ["The execution role", "The task role", "Neither"], right: 0, why: "ECS reads them before your code starts." },
  ],
  explain: "Describe how a new version of doc-api gets from your laptop to running on Fargate, and how it gets its secrets and S3 access.",
  practice: [
    { ask: "What does a service do in ECS?", options: ["Keeps a number of tasks running", "Builds images", "Stores secrets"], right: 0, why: "It replaces tasks that stop." },
    { ask: "Where do plain settings like BUCKET go?", options: ["environment", "secrets", "The image tag"], right: 0, why: "Secrets go under secrets." },
    { ask: "What does assignPublicIp=ENABLED give the task?", options: ["An address on the internet", "A database", "A load balancer"], right: 0, why: "It changes on each deploy." },
  ],
};
