import { expect, test } from "vitest";
import { exercise } from "./python";

test("FastAPI apps can be tested in the browser's Python", async () => {
  const code = `from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()

class Doc(BaseModel):
    title: str = Field(min_length=1)

def user(authorization: str = Header(default="")):
    if not authorization:
        raise HTTPException(401, "Sign in first")
    return authorization

@app.get("/documents/{doc_id}")
def read(doc_id: int, full: bool = False, who: str = Depends(user)):
    if doc_id != 1:
        raise HTTPException(404, "Document not found")
    return {"id": doc_id, "full": full, "who": who}

@app.post("/documents", status_code=201)
async def create(doc: Doc):
    return doc

client = TestClient(app)
r = [client.get("/documents/1?full=true", headers={"Authorization": "a"}), client.get("/documents/1"), client.get("/documents/2", headers={"Authorization": "a"}),
     client.post("/documents", json={"title": ""}), client.post("/documents", json={"title": "Invoice"}), client.get("/openapi.json")]
`;
  const result = await exercise({ packages: ["fastapi"], runs: [{ checks: [
    { say: "200 with the query", test: "r[0].status_code == 200 and r[0].json() == {'id': 1, 'full': True, 'who': 'a'}" },
    { say: "401 without a header", test: "r[1].status_code == 401" },
    { say: "404 with detail", test: "r[2].json() == {'detail': 'Document not found'}" },
    { say: "422 from pydantic", test: "r[3].status_code == 422" },
    { say: "201 created", test: "r[4].status_code == 201 and r[4].json() == {'title': 'Invoice'}" },
    { say: "openapi", test: "'/documents/{doc_id}' in r[5].json()['paths']" },
  ] }] }, code);
  expect(result).toMatchObject({ ok: true });
});
