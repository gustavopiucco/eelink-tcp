import net from "net";

const client = new net.Socket();

// Server configuration
const useRemoteServer = process.argv.includes("-server");
const HOST = useRemoteServer ? "yamanote.proxy.rlwy.net" : "localhost";
const PORT = useRemoteServer ? 58389 : 3000;

// Hexadecimal string to be sent
const hexString =
  "676712006e0002698dd60b80072100de0001526952690dbe3f01000000d6189cb5a82948acf5dec88c902d4d96c5c30c8063a46e42ad2c91abdcf825a606080f4f0000000000000014000000000000000017f000000000000000000000800000020103000176d0000000000000108e00000000";
const hexStringLarge = hexString.repeat(1); // Repeat to create a large packet
// Converts hexadecimal string to Buffer
const buffer = Buffer.from(hexStringLarge, "hex");

client.connect(PORT, HOST, () => {
  console.log(`🔌 Connected to server ${HOST}:${PORT}`);
  client.write(buffer);
  console.log(`➡️  Sent ${buffer.length} bytes`);
});

client.on("data", (data) => {
  console.log(`⬅️  Response received: ${data.toString("hex")}`);
});

client.on("close", () => {
  console.log("🔓 Connection closed");
});

client.on("error", (err) => {
  console.error(`❌ Error: ${err.message}`);
});
