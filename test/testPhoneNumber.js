const string = "+1234567890";

const buffer = Buffer.alloc(21);
buffer.write(string, 'utf-8');

const phoneNumber = buffer.toString('utf-8').replace(/\0/g, ''); // Read 21 bytes for phone number

console.log(phoneNumber);