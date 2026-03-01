# EELink TCP Service (LTE + GPS)

TCP server implementing the **EELink Protocol** for **LTE + GPS** trackers, built with **Node.js + TypeScript**.

## 1) Overview

This project accepts TCP connections from trackers, parses EELink binary packets, keeps per-device session state, and sends ACK/response packets using the same protocol.

In addition to real-time processing, the service persists operational data in MongoDB:

- session authentication;
- geographic position (latitude/longitude);
- hardware data (e.g., battery).

## 2) Stack and requirements

- Node.js 20+
- TypeScript 5
- MongoDB
- Package manager: `pnpm`

Main dependencies:

- `mongodb`
- `dotenv`
- `uuid`

Build/runtime:

- `tsup` (ESM build)

## 3) Architecture summary

### Network input

- TCP server bound to `0.0.0.0:3000`.
- Per-connection inactivity timeout: 5 minutes.
- Each client gets a `clientId` (UUID) and an in-memory state object.

### Parsing pipeline

1. Receives TCP buffer.
2. Merges it with previous incomplete buffer (if fragmented).
3. Validates EELink header (`mark = 0x6767`).
4. Reads `PID`, `size`, `sequence`.
5. Routes to the handler by PID.
6. Stores partial packet leftovers for the next read.

### Session management

- Connected client manager (singleton).
- Per-connection state: authentication, IMEI, last position, battery, timestamps.
- On disconnect: marks authentication session as inactive in the database.

## 4) Implemented protocol specification

Expected base format:

- `Mark` (2 bytes) = `0x6767`
- `PID` (1 byte)
- `Size` (2 bytes)
- `Sequence` (2 bytes)
- `Content` (N bytes)

### PIDs received from tracker

- `0x01` — **Login**
	- Extracts IMEI and firmware/device metadata.
	- Validates that the device exists in the database (`devices`).
	- Stores authentication in `authentications`.
	- Response: `PID 0x01` with UTC timestamp, supported version (`0x0202`) and action mask.

- `0x12` — **Location**
	- Reads position block and hardware block.
	- Converts raw latitude/longitude to degrees.
	- Persists position in `locations`.
	- Persists battery data in `reports`.
	- Response: `PID 0x12` (ACK using the same `sequence`).

- `0x14` — **Warning**
	- Reads position block.
	- Persists position when authenticated and coordinates are valid.
	- Response: `PID 0x14`.

- `0x16` — **Message**
	- Reads position + phone number (21 bytes) + message content.
	- Response: `PID 0x16`, returning the phone number.

### Server-side response PID supported

- `0x80` — **Instruction Response** (packet structure already available for sending).

## 5) Data model (MongoDB)

Collections used:

- `devices`
	- tracker registry by IMEI.

- `authentications`
	- per-connection login history (`clientId`, `clientAddress`, `isActive`, `logoutTime`).

- `locations`
	- position records (`latitude`, `longitude`, `altitude`, `speed`, `course`, `satellites`).

- `reports`
	- hardware telemetry (currently `batteryVoltage`).

## 6) Environment variables

Create `.env.local` (development) or set environment variables:

- `MONGODB_URI` (required)
- `MONGODB_DBNAME` (optional, default: `genesi`)
- `NODE_ENV` (optional; in non-production it loads `.env.local`)

Example:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DBNAME=genesi
NODE_ENV=development
```

## 7) Running the project

Install dependencies:

```bash
pnpm install
```

Development (watch + restart):

```bash
pnpm dev
```

Build:

```bash
pnpm build
```

Production:

```bash
pnpm start
```

## 8) Folder structure

```text
src/
	server.ts                    # TCP server bootstrap
	handlers/
		data.ts                    # framing, validation and PID routing
		packets/client/            # incoming packet handlers
		packets/server/            # response packet builders
	services/                    # business rules (auth, location, hardware)
	models/                      # MongoDB repositories/entities
	utils/                       # BufferReader/Writer and binary parsers
	lib/                         # MongoDB connection and base repository
```

## 9) Current implementation status

- ✅ Login, location, warning and message handlers implemented.
- ✅ TCP packet fragmentation handling.
- ✅ MongoDB persistence for authentication, location and hardware data.
- ⚠️ Advanced LTE/Wi-Fi fields are already represented in data types, but part of parsing is still simplified compared to the full protocol potential.

## 10) Project goal

Provide a solid, strongly typed TypeScript foundation for integrating EELink trackers into a Node.js backend, with focus on:

- reliable binary parsing;
- session traceability;
- telemetry and location persistence;
- easy evolution for new PIDs and commands.