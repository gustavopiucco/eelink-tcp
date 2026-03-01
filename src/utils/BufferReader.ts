export class BufferReader {
  public offset: number = 0;

  constructor(private buffer: Buffer, offset: number = 0) {
    this.offset = offset;
  }

  get length(): number {
    return this.buffer.length;
  }

  readUInt8(): number {
    const value = this.buffer.readUInt8(this.offset);
    this.offset += 1;
    return value;
  }

  readInt8(): number {
    const value = this.buffer.readInt8(this.offset);
    this.offset += 1;
    return value;
  }

  readUInt16BE(): number {
    const value = this.buffer.readUInt16BE(this.offset);
    this.offset += 2;
    return value;
  }

  readInt16BE(): number {
    const value = this.buffer.readInt16BE(this.offset);
    this.offset += 2;
    return value;
  }

  readUInt32BE(): number {
    const value = this.buffer.readUInt32BE(this.offset);
    this.offset += 4;
    return value;
  }

  readInt32BE(): number {
    const value = this.buffer.readInt32BE(this.offset);
    this.offset += 4;
    return value;
  }

  readUInt64BE(): bigint {
    const value = this.buffer.readBigUInt64BE(this.offset);
    this.offset += 8;
    return value;
  }

  readInt64BE(): bigint {
    const value = this.buffer.readBigInt64BE(this.offset);
    this.offset += 8;
    return value;
  }

  subarray(start: number, end?: number): Buffer {
    let actualStart: number;
    let actualEnd: number;

    if (end !== undefined) {
      // Parameters: start and end are absolute positions
      actualStart = start;
      actualEnd = end;
    } else {
      // Backward compatibility: start is the length
      actualStart = this.offset;
      actualEnd = this.offset + start;
    }

    const value = this.buffer.subarray(actualStart, actualEnd);
    this.offset = actualEnd;
    return value;
  }

  skip(bytes: number): void {
    this.offset += bytes;
  }

  getOffset(): number {
    return this.offset;
  }

  setOffset(offset: number): void {
    this.offset = offset;
  }
}

export default BufferReader;
