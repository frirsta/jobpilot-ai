import { readFileSync } from "node:fs";
import { after, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore";

const env = await initializeTestEnvironment({
  projectId: "demo-jobpilot",
  firestore: { rules: readFileSync("firestore.rules", "utf8") },
});
after(() => env.cleanup());

const alice = env.authenticatedContext("alice").firestore();
const others = [env.authenticatedContext("bob").firestore(), env.unauthenticatedContext().firestore()];

for (const path of ["users/alice"]) {
  test(path, async () => {
    const own = doc(alice, path);
    await assertSucceeds(setDoc(own, { a: 1 }));
    await assertSucceeds(getDoc(own));
    await assertSucceeds(updateDoc(own, { a: 2 }));
    for (const db of others) {
      await assertFails(getDoc(doc(db, path)));
      await assertFails(setDoc(doc(db, path), { a: 3 }));
      await assertFails(updateDoc(doc(db, path), { a: 3 }));
      await assertFails(deleteDoc(doc(db, path)));
    }
    await assertSucceeds(deleteDoc(own));
  });
}

test("unmatched paths are denied", async () => {
  await assertFails(getDocs(collection(alice, "users")));
  await assertFails(setDoc(doc(alice, "users/alice/other/1"), { a: 1 }));
  await assertFails(getDoc(doc(alice, "jobs/1")));
});
