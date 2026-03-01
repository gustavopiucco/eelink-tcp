import { Socket } from 'net';

export class BufferWriter {
  private chunks: Buffer[] = [];
  private offset: number = 0;
  private finalBuffer?: Buffer;

  private push(buffer: Buffer): void {
    this.chunks.push(buffer);
    this.offset += buffer.length;
    this.finalBuffer = undefined;
  }

  writeUInt8(value: number): void {
    const buf = Buffer.allocUnsafe(1);
    buf.writeUInt8(value);
    this.push(buf);
  }

  writeInt8(value: number): void {
    const buf = Buffer.allocUnsafe(1);
    buf.writeInt8(value);
    this.push(buf);
  }

  writeUInt16BE(value: number): void {
    const buf = Buffer.allocUnsafe(2);
    buf.writeUInt16BE(value);
    this.push(buf);
  }

  writeInt16BE(value: number): void {
    const buf = Buffer.allocUnsafe(2);
    buf.writeInt16BE(value);
    this.push(buf);
  }

  writeUInt32BE(value: number): void {
    const buf = Buffer.allocUnsafe(4);
    buf.writeUInt32BE(value);
    this.push(buf);
  }

  writeInt32BE(value: number): void {
    const buf = Buffer.allocUnsafe(4);
    buf.writeInt32BE(value);
    this.push(buf);
  }

  writeBigUInt64BE(value: bigint | number): void {
    const buf = Buffer.allocUnsafe(8);
    buf.writeBigUInt64BE(BigInt(value));
    this.push(buf);
  }

  writeBigInt64BE(value: bigint | number): void {
    const buf = Buffer.allocUnsafe(8);
    buf.writeBigInt64BE(BigInt(value));
    this.push(buf);
  }

  writeBuffer(buffer: Buffer): void {
    const buf = Buffer.from(buffer);
    this.push(buf);
  }

  writeBytes(arrayLike: BufferLike): void {
    const buf = Buffer.from(arrayLike);
    this.push(buf);
  }

  writeZeroes(length: number): void {
    const buf = Buffer.alloc(length, 0);
    this.push(buf);
  }

  writeString(size: number, value: string): void {
    const buf = Buffer.alloc(size, 0);
    const stringBuffer = Buffer.from(value, 'utf8');
    stringBuffer.copy(buf, 0, 0, Math.min(stringBuffer.length, size));
    this.push(buf);
  }

  writeUInt16BEAt(buffer: Buffer, offset: number, value: number): void {
    buffer.writeUInt16BE(value, offset);
  }

  setSize(sizeOffset: number): void {
    const buffer = this.toBuffer();
    const size = buffer.length - sizeOffset - 2;
    buffer.writeUInt16BE(size, sizeOffset);
    this.finalBuffer = buffer;
  }

  send(socket: Socket, buffer?: Buffer): void {
    const payload = buffer ?? this.finalBuffer ?? this.toBuffer();

    socket.write(payload, (err: Error | null | undefined) => {
      if (err) {
        console.error('❌ Error on socket write:', err, payload);
      } else {
        console.log(`📦 Buffer sent: ${payload.toString('hex')}`);
      }
    });
  }

  getOffset(): number {
    return this.offset;
  }

  getBuffer(): Buffer {
    return this.finalBuffer ?? this.toBuffer();
  }

  toBuffer(): Buffer {
    return Buffer.concat(this.chunks, this.offset);
  }
}

type BufferLike = string | Buffer | Uint8Array | readonly number[];

export default BufferWriter;
