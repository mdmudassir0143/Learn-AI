import type { Lesson } from "@/lib/types";

const signed = "https://doc-api-files.s3.ap-south-1.amazonaws.com/users/1/8f2c-rent.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=ASIAEXAMPLE%2F20260301%2Fap-south-1%2Fs3%2Faws4_request&X-Amz-Date=20260301T101500Z&X-Amz-Expires=300&X-Amz-SignedHeaders=host&X-Amz-Signature=3b1f0c";

export const lesson: Lesson = {
  n: 46,
  title: "Storing files in S3",
  skill: "AWS",
  topics: [
    {
      short: "Buckets and objects",
      head: "S3 stores files as objects, each under a key, inside a bucket",
      concept: [
        "A bucket is a named container for files; its name is unique across all of AWS, such as doc-api-files-asha-2026. Each file is an object: its bytes, a key such as users/1/8f2c-rent.pdf, and metadata such as its content type. Slashes in keys look like folders in the console, but they're just part of the name.",
        "Your API stores the file in S3 and the details in PostgreSQL: the document row keeps the key, the original filename and the size. In Python, boto3 talks to S3: s3.put_object to upload, s3.get_object to download, s3.delete_object to delete.",
      ],
      why: "Databases are bad at holding large files and servers lose files on every redeploy. S3 keeps any number of files safely, and you pay only for what you store.",
      whyCode: `documents.file_key = "users/1/8f2c-rent.pdf"   # the file itself is in S3`,
      example: `import boto3

s3 = boto3.client("s3", region_name="ap-south-1")
with open("rent.pdf", "rb") as f:
    s3.put_object(Bucket="doc-api-files-asha-2026", Key="users/1/8f2c-rent.pdf", Body=f, ContentType="application/pdf")

obj = s3.get_object(Bucket="doc-api-files-asha-2026", Key="users/1/8f2c-rent.pdf")
print(obj["ContentLength"], obj["ContentType"])`,
      walk: [
        [[2], "A client for S3 in Mumbai. It finds credentials on its own: your SSO profile locally, the server's role on AWS."],
        [[3, 4], "Upload: bucket, key, the bytes and their type."],
        [[6, 7], "Download it again; the body and its details come back."],
      ],
      realTitle: "keys group files by owner",
      real: "Starting every key with users/{id}/ makes it easy to list, check or delete one user's files, and to spot a key that doesn't belong to the person asking.",
      realCode: `keys = ["users/1/8f2c-rent.pdf", "users/1/91aa-payslip.pdf", "users/2/c0d1-loan.pdf"]
by_user = {}
for key in keys:
    user = key.split("/")[1]
    by_user.setdefault(user, []).append(key.rsplit("/", 1)[1])
print(by_user)`,
      realNote: "S3 can list by prefix too: list_objects_v2(Bucket=..., Prefix=\"users/1/\").",
      uses: ["Uploaded documents", "Generated reports", "Backups"],
      slip: "You pick a bucket name someone already has.",
      slipCode: `aws s3 mb s3://documents
# make_bucket failed: s3://documents An error occurred (BucketAlreadyExists)`,
      slipSee: "BucketAlreadyExists",
      slipFix: "bucket names are shared by every AWS account in the world. Add something of your own, such as doc-api-files-yourname-2026.",
      q: { ask: "Where does the uploaded file's data go, and where do its details go?", options: ["The file in S3, the details in PostgreSQL", "Both in PostgreSQL", "Both on the server's disk"], right: 0, why: "Each store does what it's good at." },
      remember: "Bucket (globally unique name) → objects under keys. Files in S3, their details in the database.",
      link: { name: "boto3: S3 examples", url: "https://boto3.amazonaws.com/v1/documentation/api/latest/guide/s3-examples.html", time: "15 min: read Uploading files and Presigned URLs" },
      checks: {
        real: { prints: "{'1': ['8f2c-rent.pdf', '91aa-payslip.pdf'], '2': ['c0d1-loan.pdf']}" },
      },
    },
    {
      short: "Keep buckets private",
      head: "Block all public access; only your API's role can reach the files",
      concept: [
        "New buckets block public access by default; keep it that way. Nobody can then read an object by guessing its URL, and a mistaken setting can't make it public. Your API reads and writes through its IAM role, with the policy from lesson 45.",
        "Also turn on default encryption (on by default for new buckets) and, for a document store, versioning, so an overwritten or deleted file can be recovered.",
      ],
      why: "Public S3 buckets are behind some of the largest data leaks: millions of records readable by anyone with the URL. For financial documents, private is the only setting.",
      whyCode: `Block all public access: On`,
      example: `aws s3api get-public-access-block --bucket doc-api-files-asha-2026
{
    "PublicAccessBlockConfiguration": {
        "BlockPublicAcls": true,
        "IgnorePublicAcls": true,
        "BlockPublicPolicy": true,
        "RestrictPublicBuckets": true
    }
}`,
      walk: [
        [[0], "Ask S3 how the bucket's public access is set."],
        [[3, 4, 5, 6], "All four true: nothing in this bucket can be made public."],
      ],
      realTitle: "versioning, for mistakes",
      real: "With versioning on, deleting or overwriting keeps the old version, which you can restore. Old versions cost storage, so a lifecycle rule can remove them after, say, 30 days.",
      realCode: `aws s3api put-bucket-versioning --bucket doc-api-files-asha-2026 \\
  --versioning-configuration Status=Enabled
aws s3api list-object-versions --bucket doc-api-files-asha-2026 --prefix users/1/`,
      realNote: "list-object-versions shows every version of each key.",
      uses: ["Every bucket with user files", "Audits", "Recovering deleted files"],
      slip: "You make the bucket public so the app can show files.",
      slipCode: `# Block public access: Off
# Bucket policy: {"Effect": "Allow", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::doc-api-files-asha-2026/*"}
curl https://doc-api-files-asha-2026.s3.amazonaws.com/users/2/c0d1-loan.pdf
# 200 OK: anyone can download anyone's loan document`,
      slipSee: "anyone can download anyone's loan document",
      slipFix: "keep the bucket private, and give the app short-lived signed links instead, as the next topic shows.",
      q: { ask: "How should the app let a user download their file from a private bucket?", options: ["A short-lived signed link", "Make the bucket public", "Email the file"], right: 0, why: "Only that file, only for a few minutes." },
      remember: "Block public access, encryption on, versioning on. Only your API's role touches the files.",
    },
    {
      short: "Upload and download with signed links",
      head: "A signed link lets one person reach one file for a few minutes",
      concept: [
        "s3.generate_presigned_url(\"get_object\", Params={\"Bucket\": ..., \"Key\": ...}, ExpiresIn=300) returns a URL with a signature and an expiry. Anyone holding it can download that one object until it expires, without AWS credentials. The same works with \"put_object\" for uploads straight from the browser to S3.",
        "The signing happens in your API, so that's where the owner check goes: look the document up with WHERE id = ? AND user_id = ?, and only then sign its key. A link is only as safe as the check before it.",
      ],
      why: "Files stay private, your server doesn't have to pass large files through itself, and a leaked link stops working within minutes.",
      whyCode: `url = s3.generate_presigned_url("get_object", Params={...}, ExpiresIn=300)`,
      example: `from urllib.parse import parse_qs, urlsplit

url = "${signed}"
parts = urlsplit(url)
query = parse_qs(parts.query)
print(parts.path)
print(query["X-Amz-Expires"][0], "seconds from", query["X-Amz-Date"][0])
print("signed:", "X-Amz-Signature" in query)`,
      walk: [
        [[2], "A real signed link has this shape: the object's address, then the signing details."],
        [[5], "Which object it's for."],
        [[6], "Valid for 300 seconds from when it was signed."],
        [[7], "The signature; changing any part of the link makes it invalid."],
      ],
      realTitle: "the download route",
      real: "The API checks ownership in the database, then answers with a fresh link; the app opens it.",
      realCode: `@app.get("/documents/{doc_id}/download")
def download(doc_id: int, user_id: int = Depends(current_user), session: Session = Depends(get_session)):
    doc = get_owned(session, user_id, doc_id)          # 404 if it isn't theirs
    url = s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.bucket, "Key": doc.file_key},
        ExpiresIn=300,
    )
    return {"url": url}`,
      realNote: "get_owned is lesson 37's helper.",
      uses: ["Downloads", "Uploads straight from the browser", "Sharing a file for a short time"],
      slip: "You sign whatever key the client sends.",
      slipCode: `def download(user_id, key):
    return f"signed link for {key}"

print(download(user_id=1, key="users/2/c0d1-loan.pdf"))`,
      slipSee: "signed link for users/2/c0d1-loan.pdf",
      slipFix: "Asha just got a working link to Ravi's file. Take a document id, check the owner in the database, and sign the key stored there.",
      q: { ask: "Where does the owner check happen for a signed download link?", options: ["In your API, before signing", "In S3", "In the browser"], right: 0, why: "S3 trusts any valid signature." },
      remember: "Check the owner, then sign the stored key, for a few minutes.",
      checks: {
        example: { prints: "/users/1/8f2c-rent.pdf\n300 seconds from 20260301T101500Z\nsigned: True" },
        slip: { prints: "signed link for users/2/c0d1-loan.pdf" },
      },
    },
  ],
  restText: "Your API can now store any number of files safely, and hand them out one person, one file, a few minutes at a time.",
  later: [
    { name: "The database on AWS", why: "Where the file details live.", when: "Lesson 47" },
    { name: "The server's role", why: "How the API gets S3 access without keys.", when: "Lesson 48" },
  ],
  skip: [
    { name: "CloudFront", why: "A CDN for public files; yours are private." },
    { name: "Storage classes and Glacier", why: "Cheaper storage for old files; later." },
    { name: "Multipart uploads", why: "For files over 100 MB; documents are smaller." },
  ],
  exercise: {
    kind: "code",
    title: "Safe keys for uploaded files",
    text: "Finish storage.py. safe_name(filename) keeps only the file's own name (no folders), turns anything other than letters, digits, dots, dashes and underscores into -, and returns \"file\" if nothing is left. object_key(user_id, filename) returns users/{user_id}/{random hex}-{safe name}, different every time. owns(user_id, key) says whether a key is in that user's folder.",
    file: "storage.py",
    starter: `import os, re, uuid

def safe_name(filename):
    return filename

def object_key(user_id, filename):
    return f"users/{user_id}/{filename}"

def owns(user_id, key):
    return key.startswith(f"users/{user_id}")

print(object_key(1, "March rent.pdf"))
`,
    answer: `import os, re, uuid

def safe_name(filename):
    name = os.path.basename(filename.replace("\\\\", "/"))
    name = re.sub(r"[^A-Za-z0-9._-]", "-", name).strip(".-")
    return name or "file"

def object_key(user_id, filename):
    return f"users/{user_id}/{uuid.uuid4().hex}-{safe_name(filename)}"

def owns(user_id, key):
    return key.startswith(f"users/{user_id}/")

print(object_key(1, "March rent.pdf"))
`,
    hints: [
      "os.path.basename drops the folders; replace backslashes with / first, for Windows paths.",
      "re.sub(r\"[^A-Za-z0-9._-]\", \"-\", name), then strip leading dots and dashes; return \"file\" if empty.",
      "Use uuid.uuid4().hex in the key, and end the prefix in owns with a slash: users/{user_id}/",
    ],
    mode: "script",
    runLabel: "Run program",
    runs: [{ checks: [
      { say: "Keys should look like users/1/<random hex>-March-rent.pdf.", test: "__import__('re').fullmatch(r'users/1/[0-9a-f]{32}-March-rent\\.pdf', object_key(1, 'March rent.pdf')) is not None" },
      { say: "Two uploads with the same name must get different keys.", test: "object_key(1, 'rent.pdf') != object_key(1, 'rent.pdf')" },
      { say: "Folders in the name must be dropped: ../../users/2/loan.pdf becomes loan.pdf.", test: "safe_name('../../users/2/loan.pdf') == 'loan.pdf' and safe_name('C:\\\\Users\\\\asha\\\\rent.pdf') == 'rent.pdf'" },
      { say: "A name with nothing usable, such as \"..\", should become \"file\".", test: "safe_name('..') == 'file' and safe_name('???') == 'file'" },
      { say: "owns(1, key) should be True for user 1's keys.", test: "owns(1, object_key(1, 'rent.pdf'))" },
      { say: "User 1 must not own user 12's files: end the prefix with a slash.", test: "not owns(1, 'users/12/abc-loan.pdf')" },
    ] }],
  },
  build: {
    title: "Store document files in S3",
    text: "Add file upload and download to doc-api, with a private bucket and signed links.",
    needsComputer: true,
    steps: "pip install boto3 && pip freeze > requirements.txt\naws s3 mb s3://doc-api-files-yourname-2026 --region ap-south-1 --profile doc-api-admin\naws s3api put-bucket-versioning --bucket doc-api-files-yourname-2026 --versioning-configuration Status=Enabled --profile doc-api-admin",
    tasks: [
      "Create a private bucket with versioning on",
      "Add file_key, filename and size columns to documents with a migration",
      "Add POST /documents/{doc_id}/file that uploads with put_object, using this exercise's object_key",
      "Add GET /documents/{doc_id}/download that checks the owner and returns a 5-minute signed link",
      "Upload a synthetic PDF, never a real document, download it through the link, then commit and push",
    ],
    proof: { label: "Paste the key of an uploaded file and the status of opening its link after 6 minutes", help: "An expired link should answer 403." },
  },
  check: [
    { ask: "Why put a random part in every object key?", options: ["Two files with the same name don't overwrite each other", "S3 requires it", "It makes files smaller"], right: 0, why: "Keys must be unique." },
    { ask: "Why does owns check users/1/ with the slash?", options: ["Otherwise users/12/ also starts with users/1", "S3 needs slashes", "It's faster"], right: 0, why: "A classic prefix bug." },
  ],
  explain: "Follow a document from the user's upload to their download link, saying where the file and its details are stored and where ownership is checked.",
  practice: [
    { ask: "What is an S3 object's key?", options: ["Its name inside the bucket", "A password", "Its size"], right: 0, why: "Slashes in it look like folders." },
    { ask: "What does ExpiresIn=300 on a signed link mean?", options: ["It works for 5 minutes", "It works 300 times", "The file is deleted after 300 seconds"], right: 0, why: "Then S3 refuses it." },
    { ask: "Should a document bucket allow public access?", options: ["No", "Yes", "Only for PDFs"], right: 0, why: "Signed links instead." },
  ],
};
