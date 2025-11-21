// Simple test script to verify backend is working
const testEndpoints = async () => {
  const BASE_URL = "http://localhost:3000";

  console.log("🧪 Testing Yalidine Backend API...\n");

  const tests = [
    { name: "GET Parcels", endpoint: "/api/parcels" },
    { name: "GET Security Events", endpoint: "/api/security/events" },
    { name: "GET Anomalies", endpoint: "/api/anomalies" },
    { name: "GET Security Stats", endpoint: "/api/security/stats" },
  ];

  for (const test of tests) {
    try {
      const response = await fetch(`${BASE_URL}${test.endpoint}`);
      const data = await response.json();

      if (response.ok) {
        console.log(
          `✅ ${test.name}: OK (${
            Array.isArray(data) ? data.length : "object"
          } items)`
        );
      } else {
        console.log(`❌ ${test.name}: Failed (${response.status})`);
      }
    } catch (error) {
      console.log(`❌ ${test.name}: Error - ${error.message}`);
    }
  }

  console.log("\n✅ Testing complete!");
};

// Run if Node.js is available
if (typeof fetch === "undefined") {
  console.log("Please run this with Node.js 18+ or in a browser console");
  console.log(
    "Or test manually with: curl http://localhost:3000/api/security/events"
  );
} else {
  testEndpoints();
}
