const http = require("http");

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = {
      hostname: "localhost",
      port: 3000,
      path,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(data),
      },
    };
    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on("error", (e) => reject(e));
    req.write(data);
    req.end();
  });
}

async function main() {
  console.log("Testing login flow...\n");

  // Test 1: Admin login
  console.log("1. Admin login (ankitkrverma429@gmail.com / Ankit@8434)");
  try {
    const result = await post("/api/auth/signin", {
      email: "ankitkrverma429@gmail.com",
      password: "Ankit@8434",
      csrfToken: "test",
      callbackUrl: "/",
      json: true,
    });
    console.log("   Status:", result.status);
    console.log("   Response:", JSON.stringify(result.body, null, 2));
  } catch (e) {
    console.log("   Error:", e.message);
  }

  // Test 2: Check if nextauth route exists
  console.log("\n2. Checking server is up...");
  try {
    const result = await post("/api/auth/csrf", {});
    console.log("   CSRF Status:", result.status);
  } catch (e) {
    console.log("   Error:", e.message);
  }
}

main();
