import net from "net";

const client = new net.Socket();

// Server configuration
const HOST = "localhost";
const PORT = 3000;

// Hexadecimal string to be sent
const hexString = "67670100180005035254407167747100200205020500010432000088BD";

// Converts hexadecimal string to Buffer
const buffer = Buffer.from(hexString, "hex");

client.connect(PORT, HOST, () => {
  console.log(`Connected to server ${HOST}:${PORT}`);
  client.write(buffer);
  console.log(`Sent: ${hexString}`);
});

client.on("data", (data) => {
  console.log(`Response received: ${data.toString("hex")}`);
});

client.on("close", () => {
  console.log("Connection closed");
});

client.on("error", (err) => {
  console.error(`Error: ${err.message}`);
});
