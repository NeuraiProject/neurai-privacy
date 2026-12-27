// node_modules/@neuraiproject/neurai-create-transaction/dist/index.js
function toRawInteger(value, label = "amount") {
  if (typeof value == "bigint")
    return value;
  if (typeof value == "number" && Number.isSafeInteger(value) || typeof value == "string" && /^-?\d+$/.test(value) && value.length <= 100)
    return BigInt(value);
  throw new Error(`${label}: expected an exact integer; use bigint or an integer string for large values`);
}
function ensureHex(hex2, label = "hex") {
  let normalized = String(hex2 || "").trim().toLowerCase();
  if (!/^[0-9a-f]*$/.test(normalized) || normalized.length % 2 !== 0)
    throw new Error(`Invalid ${label}: expected even-length hex string`);
  return normalized;
}
function hexToBytes(hex2) {
  let normalized = ensureHex(hex2), bytes2 = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < normalized.length; i += 2)
    bytes2[i / 2] = Number.parseInt(normalized.slice(i, i + 2), 16);
  return bytes2;
}
function bytesToHex(bytes2) {
  return Array.from(bytes2, (value) => value.toString(16).padStart(2, "0")).join("");
}
function concatBytes(...parts) {
  let total = parts.reduce((sum, part) => sum + part.length, 0), out = new Uint8Array(total), offset = 0;
  for (let part of parts)
    out.set(part, offset), offset += part.length;
  return out;
}
function reverseBytes(bytes2) {
  return Uint8Array.from(Array.from(bytes2).reverse());
}
function u32LE(value) {
  if (!Number.isInteger(value) || value < 0 || value > 4294967295)
    throw new Error(`uint32 out of range: ${value}`);
  let out = new Uint8Array(4);
  return new DataView(out.buffer).setUint32(0, value, !0), out;
}
function u64LE(value) {
  let bigintValue = toRawInteger(value);
  if (bigintValue < 0n || bigintValue > 0xffffffffffffffffn)
    throw new Error(`uint64 out of range: ${bigintValue}`);
  let out = new Uint8Array(8), remaining = bigintValue;
  for (let i = 0; i < 8; i += 1)
    out[i] = Number(remaining & 0xffn), remaining >>= 8n;
  return out;
}
function compactSize(value) {
  let bigintValue = toRawInteger(value);
  if (bigintValue < 0n)
    throw new Error("CompactSize cannot encode negative numbers");
  return bigintValue < 253n ? Uint8Array.of(Number(bigintValue)) : bigintValue <= 0xffffn ? concatBytes(Uint8Array.of(253), u16LE(Number(bigintValue))) : bigintValue <= 0xffffffffn ? concatBytes(Uint8Array.of(254), u32LE(Number(bigintValue))) : concatBytes(Uint8Array.of(255), u64LE(bigintValue));
}
function u16LE(value) {
  if (!Number.isInteger(value) || value < 0 || value > 65535)
    throw new Error(`uint16 out of range: ${value}`);
  let out = new Uint8Array(2);
  return new DataView(out.buffer).setUint16(0, value, !0), out;
}
function base(ALPHABET2) {
  if (ALPHABET2.length >= 255)
    throw new TypeError("Alphabet too long");
  let BASE_MAP = new Uint8Array(256);
  for (let j = 0; j < BASE_MAP.length; j++)
    BASE_MAP[j] = 255;
  for (let i = 0; i < ALPHABET2.length; i++) {
    let x = ALPHABET2.charAt(i), xc = x.charCodeAt(0);
    if (BASE_MAP[xc] !== 255)
      throw new TypeError(x + " is ambiguous");
    BASE_MAP[xc] = i;
  }
  let BASE = ALPHABET2.length, LEADER = ALPHABET2.charAt(0), FACTOR = Math.log(BASE) / Math.log(256), iFACTOR = Math.log(256) / Math.log(BASE);
  function encode2(source) {
    if (source instanceof Uint8Array || (ArrayBuffer.isView(source) ? source = new Uint8Array(source.buffer, source.byteOffset, source.byteLength) : Array.isArray(source) && (source = Uint8Array.from(source))), !(source instanceof Uint8Array))
      throw new TypeError("Expected Uint8Array");
    if (source.length === 0)
      return "";
    let zeroes = 0, length = 0, pbegin = 0, pend = source.length;
    for (; pbegin !== pend && source[pbegin] === 0; )
      pbegin++, zeroes++;
    let size = (pend - pbegin) * iFACTOR + 1 >>> 0, b58 = new Uint8Array(size);
    for (; pbegin !== pend; ) {
      let carry = source[pbegin], i = 0;
      for (let it1 = size - 1; (carry !== 0 || i < length) && it1 !== -1; it1--, i++)
        carry += 256 * b58[it1] >>> 0, b58[it1] = carry % BASE >>> 0, carry = carry / BASE >>> 0;
      if (carry !== 0)
        throw new Error("Non-zero carry");
      length = i, pbegin++;
    }
    let it2 = size - length;
    for (; it2 !== size && b58[it2] === 0; )
      it2++;
    let str = LEADER.repeat(zeroes);
    for (; it2 < size; ++it2)
      str += ALPHABET2.charAt(b58[it2]);
    return str;
  }
  function decodeUnsafe(source) {
    if (typeof source != "string")
      throw new TypeError("Expected String");
    if (source.length === 0)
      return new Uint8Array();
    let psz = 0, zeroes = 0, length = 0;
    for (; source[psz] === LEADER; )
      zeroes++, psz++;
    let size = (source.length - psz) * FACTOR + 1 >>> 0, b256 = new Uint8Array(size);
    for (; psz < source.length; ) {
      let charCode = source.charCodeAt(psz);
      if (charCode > 255)
        return;
      let carry = BASE_MAP[charCode];
      if (carry === 255)
        return;
      let i = 0;
      for (let it3 = size - 1; (carry !== 0 || i < length) && it3 !== -1; it3--, i++)
        carry += BASE * b256[it3] >>> 0, b256[it3] = carry % 256 >>> 0, carry = carry / 256 >>> 0;
      if (carry !== 0)
        throw new Error("Non-zero carry");
      length = i, psz++;
    }
    let it4 = size - length;
    for (; it4 !== size && b256[it4] === 0; )
      it4++;
    let vch = new Uint8Array(zeroes + (size - it4)), j = zeroes;
    for (; it4 !== size; )
      vch[j++] = b256[it4++];
    return vch;
  }
  function decode(string) {
    let buffer = decodeUnsafe(string);
    if (buffer)
      return buffer;
    throw new Error("Non-base" + BASE + " character");
  }
  return {
    encode: encode2,
    decodeUnsafe,
    decode
  };
}
var ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz", base58 = base(ALPHABET);
var dist = {}, hasRequiredDist;
function requireDist() {
  if (hasRequiredDist) return dist;
  hasRequiredDist = 1, Object.defineProperty(dist, "__esModule", { value: !0 }), dist.bech32m = dist.bech32 = void 0;
  let ALPHABET2 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l", ALPHABET_MAP = {};
  for (let z = 0; z < ALPHABET2.length; z++) {
    let x = ALPHABET2.charAt(z);
    ALPHABET_MAP[x] = z;
  }
  function polymodStep(pre) {
    let b = pre >> 25;
    return (pre & 33554431) << 5 ^ -(b >> 0 & 1) & 996825010 ^ -(b >> 1 & 1) & 642813549 ^ -(b >> 2 & 1) & 513874426 ^ -(b >> 3 & 1) & 1027748829 ^ -(b >> 4 & 1) & 705979059;
  }
  function prefixChk(prefix) {
    let chk = 1;
    for (let i = 0; i < prefix.length; ++i) {
      let c = prefix.charCodeAt(i);
      if (c < 33 || c > 126)
        return "Invalid prefix (" + prefix + ")";
      chk = polymodStep(chk) ^ c >> 5;
    }
    chk = polymodStep(chk);
    for (let i = 0; i < prefix.length; ++i) {
      let v = prefix.charCodeAt(i);
      chk = polymodStep(chk) ^ v & 31;
    }
    return chk;
  }
  function convert(data, inBits, outBits, pad) {
    let value = 0, bits = 0, maxV = (1 << outBits) - 1, result = [];
    for (let i = 0; i < data.length; ++i)
      for (value = value << inBits | data[i], bits += inBits; bits >= outBits; )
        bits -= outBits, result.push(value >> bits & maxV);
    if (pad)
      bits > 0 && result.push(value << outBits - bits & maxV);
    else {
      if (bits >= inBits)
        return "Excess padding";
      if (value << outBits - bits & maxV)
        return "Non-zero padding";
    }
    return result;
  }
  function toWords(bytes2) {
    return convert(bytes2, 8, 5, !0);
  }
  function fromWordsUnsafe(words) {
    let res = convert(words, 5, 8, !1);
    if (Array.isArray(res))
      return res;
  }
  function fromWords(words) {
    let res = convert(words, 5, 8, !1);
    if (Array.isArray(res))
      return res;
    throw new Error(res);
  }
  function getLibraryFromEncoding(encoding) {
    let ENCODING_CONST;
    encoding === "bech32" ? ENCODING_CONST = 1 : ENCODING_CONST = 734539939;
    function encode2(prefix, words, LIMIT) {
      if (LIMIT = LIMIT || 90, prefix.length + 7 + words.length > LIMIT)
        throw new TypeError("Exceeds length limit");
      prefix = prefix.toLowerCase();
      let chk = prefixChk(prefix);
      if (typeof chk == "string")
        throw new Error(chk);
      let result = prefix + "1";
      for (let i = 0; i < words.length; ++i) {
        let x = words[i];
        if (x >> 5 !== 0)
          throw new Error("Non 5-bit word");
        chk = polymodStep(chk) ^ x, result += ALPHABET2.charAt(x);
      }
      for (let i = 0; i < 6; ++i)
        chk = polymodStep(chk);
      chk ^= ENCODING_CONST;
      for (let i = 0; i < 6; ++i) {
        let v = chk >> (5 - i) * 5 & 31;
        result += ALPHABET2.charAt(v);
      }
      return result;
    }
    function __decode(str, LIMIT) {
      if (LIMIT = LIMIT || 90, str.length < 8)
        return str + " too short";
      if (str.length > LIMIT)
        return "Exceeds length limit";
      let lowered = str.toLowerCase(), uppered = str.toUpperCase();
      if (str !== lowered && str !== uppered)
        return "Mixed-case string " + str;
      str = lowered;
      let split = str.lastIndexOf("1");
      if (split === -1)
        return "No separator character for " + str;
      if (split === 0)
        return "Missing prefix for " + str;
      let prefix = str.slice(0, split), wordChars = str.slice(split + 1);
      if (wordChars.length < 6)
        return "Data too short";
      let chk = prefixChk(prefix);
      if (typeof chk == "string")
        return chk;
      let words = [];
      for (let i = 0; i < wordChars.length; ++i) {
        let c = wordChars.charAt(i), v = ALPHABET_MAP[c];
        if (v === void 0)
          return "Unknown character " + c;
        chk = polymodStep(chk) ^ v, !(i + 6 >= wordChars.length) && words.push(v);
      }
      return chk !== ENCODING_CONST ? "Invalid checksum for " + str : { prefix, words };
    }
    function decodeUnsafe(str, LIMIT) {
      let res = __decode(str, LIMIT);
      if (typeof res == "object")
        return res;
    }
    function decode(str, LIMIT) {
      let res = __decode(str, LIMIT);
      if (typeof res == "object")
        return res;
      throw new Error(res);
    }
    return {
      decodeUnsafe,
      decode,
      encode: encode2,
      toWords,
      fromWordsUnsafe,
      fromWords
    };
  }
  return dist.bech32 = getLibraryFromEncoding("bech32"), dist.bech32m = getLibraryFromEncoding("bech32m"), dist;
}
var distExports = requireDist();
function isBytes$1(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
}
function abytes$1(b, ...lengths) {
  if (!isBytes$1(b))
    throw new Error("Uint8Array expected");
  if (lengths.length > 0 && !lengths.includes(b.length))
    throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
}
function aexists$1(instance, checkFinished = !0) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput$1(out, instance) {
  abytes$1(out);
  let min = instance.outputLen;
  if (out.length < min)
    throw new Error("digestInto() expects output buffer of length at least " + min);
}
function clean$1(...arrays) {
  for (let i = 0; i < arrays.length; i++)
    arrays[i].fill(0);
}
function createView$1(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr$1(word2, shift) {
  return word2 << 32 - shift | word2 >>> shift;
}
function utf8ToBytes(str) {
  if (typeof str != "string")
    throw new Error("string expected");
  return new Uint8Array(new TextEncoder().encode(str));
}
function toBytes(data) {
  return typeof data == "string" && (data = utf8ToBytes(data)), abytes$1(data), data;
}
var Hash = class {
};
function createHasher$1(hashCons) {
  let hashC = (msg) => hashCons().update(toBytes(msg)).digest(), tmp = hashCons();
  return hashC.outputLen = tmp.outputLen, hashC.blockLen = tmp.blockLen, hashC.create = () => hashCons(), hashC;
}
function setBigUint64(view, byteOffset, value, isLE) {
  if (typeof view.setBigUint64 == "function")
    return view.setBigUint64(byteOffset, value, isLE);
  let _32n = BigInt(32), _u32_max = BigInt(4294967295), wh = Number(value >> _32n & _u32_max), wl = Number(value & _u32_max), h = isLE ? 4 : 0, l = isLE ? 0 : 4;
  view.setUint32(byteOffset + h, wh, isLE), view.setUint32(byteOffset + l, wl, isLE);
}
function Chi$1(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj$1(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD$1 = class extends Hash {
  constructor(blockLen, outputLen, padOffset, isLE) {
    super(), this.finished = !1, this.length = 0, this.pos = 0, this.destroyed = !1, this.blockLen = blockLen, this.outputLen = outputLen, this.padOffset = padOffset, this.isLE = isLE, this.buffer = new Uint8Array(blockLen), this.view = createView$1(this.buffer);
  }
  update(data) {
    aexists$1(this), data = toBytes(data), abytes$1(data);
    let { view, buffer, blockLen } = this, len = data.length;
    for (let pos = 0; pos < len; ) {
      let take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        let dataView = createView$1(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos), this.pos += take, pos += take, this.pos === blockLen && (this.process(view, 0), this.pos = 0);
    }
    return this.length += data.length, this.roundClean(), this;
  }
  digestInto(out) {
    aexists$1(this), aoutput$1(out, this), this.finished = !0;
    let { buffer, view, blockLen, isLE } = this, { pos } = this;
    buffer[pos++] = 128, clean$1(this.buffer.subarray(pos)), this.padOffset > blockLen - pos && (this.process(view, 0), pos = 0);
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    setBigUint64(view, blockLen - 8, BigInt(this.length * 8), isLE), this.process(view, 0);
    let oview = createView$1(out), len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen should be aligned to 32bit");
    let outLen = len / 4, state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE);
  }
  digest() {
    let { buffer, outputLen } = this;
    this.digestInto(buffer);
    let res = buffer.slice(0, outputLen);
    return this.destroy(), res;
  }
  _cloneInto(to) {
    to || (to = new this.constructor()), to.set(...this.get());
    let { blockLen, buffer, length, finished, destroyed, pos } = this;
    return to.destroyed = destroyed, to.finished = finished, to.length = length, to.pos = pos, length % blockLen && to.buffer.set(buffer), to;
  }
  clone() {
    return this._cloneInto();
  }
}, SHA256_IV$1 = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), SHA256_K$1 = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), SHA256_W$1 = /* @__PURE__ */ new Uint32Array(64), SHA256 = class extends HashMD$1 {
  constructor(outputLen = 32) {
    super(64, outputLen, 8, !1), this.A = SHA256_IV$1[0] | 0, this.B = SHA256_IV$1[1] | 0, this.C = SHA256_IV$1[2] | 0, this.D = SHA256_IV$1[3] | 0, this.E = SHA256_IV$1[4] | 0, this.F = SHA256_IV$1[5] | 0, this.G = SHA256_IV$1[6] | 0, this.H = SHA256_IV$1[7] | 0;
  }
  get() {
    let { A, B, C, D, E, F, G, H } = this;
    return [A, B, C, D, E, F, G, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G, H) {
    this.A = A | 0, this.B = B | 0, this.C = C | 0, this.D = D | 0, this.E = E | 0, this.F = F | 0, this.G = G | 0, this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W$1[i] = view.getUint32(offset, !1);
    for (let i = 16; i < 64; i++) {
      let W15 = SHA256_W$1[i - 15], W2 = SHA256_W$1[i - 2], s0 = rotr$1(W15, 7) ^ rotr$1(W15, 18) ^ W15 >>> 3, s1 = rotr$1(W2, 17) ^ rotr$1(W2, 19) ^ W2 >>> 10;
      SHA256_W$1[i] = s1 + SHA256_W$1[i - 7] + s0 + SHA256_W$1[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      let sigma1 = rotr$1(E, 6) ^ rotr$1(E, 11) ^ rotr$1(E, 25), T1 = H + sigma1 + Chi$1(E, F, G) + SHA256_K$1[i] + SHA256_W$1[i] | 0, T2 = (rotr$1(A, 2) ^ rotr$1(A, 13) ^ rotr$1(A, 22)) + Maj$1(A, B, C) | 0;
      H = G, G = F, F = E, E = D + T1 | 0, D = C, C = B, B = A, A = T1 + T2 | 0;
    }
    A = A + this.A | 0, B = B + this.B | 0, C = C + this.C | 0, D = D + this.D | 0, E = E + this.E | 0, F = F + this.F | 0, G = G + this.G | 0, H = H + this.H | 0, this.set(A, B, C, D, E, F, G, H);
  }
  roundClean() {
    clean$1(SHA256_W$1);
  }
  destroy() {
    this.set(0, 0, 0, 0, 0, 0, 0, 0), clean$1(this.buffer);
  }
}, sha256$2 = /* @__PURE__ */ createHasher$1(() => new SHA256()), sha256$1 = sha256$2;
function bs58checkBase(checksumFn) {
  function encode2(payload) {
    var payloadU8 = Uint8Array.from(payload), checksum = checksumFn(payloadU8), length = payloadU8.length + 4, both = new Uint8Array(length);
    return both.set(payloadU8, 0), both.set(checksum.subarray(0, 4), payloadU8.length), base58.encode(both);
  }
  function decodeRaw(buffer) {
    var payload = buffer.slice(0, -4), checksum = buffer.slice(-4), newChecksum = checksumFn(payload);
    if (!(checksum[0] ^ newChecksum[0] | checksum[1] ^ newChecksum[1] | checksum[2] ^ newChecksum[2] | checksum[3] ^ newChecksum[3]))
      return payload;
  }
  function decodeUnsafe(str) {
    var buffer = base58.decodeUnsafe(str);
    if (buffer != null)
      return decodeRaw(buffer);
  }
  function decode(str) {
    var buffer = base58.decode(str), payload = decodeRaw(buffer);
    if (payload == null)
      throw new Error("Invalid checksum");
    return payload;
  }
  return {
    encode: encode2,
    decode,
    decodeUnsafe
  };
}
function sha256x2(buffer) {
  return sha256$1(sha256$1(buffer));
}
var bs58check = bs58checkBase(sha256x2);
function isBytes(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
function abytes(value, length, title = "") {
  let bytes2 = isBytes(value), len = value?.length;
  if (!bytes2 || length !== void 0) {
    let prefix = title && `"${title}" `, ofLen = "", got = bytes2 ? `length=${len}` : `type=${typeof value}`, message = prefix + "expected Uint8Array" + ofLen + ", got " + got;
    throw bytes2 ? new RangeError(message) : new TypeError(message);
  }
  return value;
}
function aexists(instance, checkFinished = !0) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput(out, instance) {
  abytes(out, void 0, "digestInto() output");
  let min = instance.outputLen;
  if (out.length < min)
    throw new RangeError('"digestInto() output" expected to be of length >=' + min);
}
function clean(...arrays) {
  for (let i = 0; i < arrays.length; i++)
    arrays[i].fill(0);
}
function createView(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr(word2, shift) {
  return word2 << 32 - shift | word2 >>> shift;
}
function createHasher(hashCons, info = {}) {
  let hashC = (msg, opts) => hashCons(opts).update(msg).digest(), tmp = hashCons(void 0);
  return hashC.outputLen = tmp.outputLen, hashC.blockLen = tmp.blockLen, hashC.canXOF = tmp.canXOF, hashC.create = (opts) => hashCons(opts), Object.assign(hashC, info), Object.freeze(hashC);
}
var oidNist = (suffix) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
});
function Chi(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD2 = class {
  blockLen;
  outputLen;
  canXOF = !1;
  padOffset;
  isLE;
  // For partial updates less than block size
  buffer;
  view;
  finished = !1;
  length = 0;
  pos = 0;
  destroyed = !1;
  constructor(blockLen, outputLen, padOffset, isLE) {
    this.blockLen = blockLen, this.outputLen = outputLen, this.padOffset = padOffset, this.isLE = isLE, this.buffer = new Uint8Array(blockLen), this.view = createView(this.buffer);
  }
  update(data) {
    aexists(this), abytes(data);
    let { view, buffer, blockLen } = this, len = data.length;
    for (let pos = 0; pos < len; ) {
      let take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        let dataView = createView(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos), this.pos += take, pos += take, this.pos === blockLen && (this.process(view, 0), this.pos = 0);
    }
    return this.length += data.length, this.roundClean(), this;
  }
  digestInto(out) {
    aexists(this), aoutput(out, this), this.finished = !0;
    let { buffer, view, blockLen, isLE } = this, { pos } = this;
    buffer[pos++] = 128, clean(this.buffer.subarray(pos)), this.padOffset > blockLen - pos && (this.process(view, 0), pos = 0);
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    view.setBigUint64(blockLen - 8, BigInt(this.length * 8), isLE), this.process(view, 0);
    let oview = createView(out), len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    let outLen = len / 4, state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE);
  }
  digest() {
    let { buffer, outputLen } = this;
    this.digestInto(buffer);
    let res = buffer.slice(0, outputLen);
    return this.destroy(), res;
  }
  _cloneInto(to) {
    to ||= new this.constructor(), to.set(...this.get());
    let { blockLen, buffer, length, finished, destroyed, pos } = this;
    return to.destroyed = destroyed, to.finished = finished, to.length = length, to.pos = pos, length % blockLen && to.buffer.set(buffer), to;
  }
  clone() {
    return this._cloneInto();
  }
}, SHA256_IV = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]), SHA256_K = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), SHA256_W = /* @__PURE__ */ new Uint32Array(64), SHA2_32B = class extends HashMD2 {
  constructor(outputLen) {
    super(64, outputLen, 8, !1);
  }
  get() {
    let { A, B, C, D, E, F, G, H } = this;
    return [A, B, C, D, E, F, G, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G, H) {
    this.A = A | 0, this.B = B | 0, this.C = C | 0, this.D = D | 0, this.E = E | 0, this.F = F | 0, this.G = G | 0, this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W[i] = view.getUint32(offset, !1);
    for (let i = 16; i < 64; i++) {
      let W15 = SHA256_W[i - 15], W2 = SHA256_W[i - 2], s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3, s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
      SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      let sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25), T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0, T2 = (rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22)) + Maj(A, B, C) | 0;
      H = G, G = F, F = E, E = D + T1 | 0, D = C, C = B, B = A, A = T1 + T2 | 0;
    }
    A = A + this.A | 0, B = B + this.B | 0, C = C + this.C | 0, D = D + this.D | 0, E = E + this.E | 0, F = F + this.F | 0, G = G + this.G | 0, H = H + this.H | 0, this.set(A, B, C, D, E, F, G, H);
  }
  roundClean() {
    clean(SHA256_W);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), clean(this.buffer);
  }
}, _SHA256 = class extends SHA2_32B {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = SHA256_IV[0] | 0;
  B = SHA256_IV[1] | 0;
  C = SHA256_IV[2] | 0;
  D = SHA256_IV[3] | 0;
  E = SHA256_IV[4] | 0;
  F = SHA256_IV[5] | 0;
  G = SHA256_IV[6] | 0;
  H = SHA256_IV[7] | 0;
  constructor() {
    super(32);
  }
}, sha256 = /* @__PURE__ */ createHasher(
  () => new _SHA256(),
  /* @__PURE__ */ oidNist(1)
), MAX_SIZE = 33554432, SELDON_SPEND_VERSION = 826559571, SELDON_SPEND_FLAG = 4;
function isSeldonSpend(tx) {
  return tx.version === SELDON_SPEND_VERSION && tx.inputs.length === 0;
}
function hash256(bytes2) {
  return sha256(sha256(bytes2));
}
var ByteReader = class {
  bytes;
  offset = 0;
  constructor(bytes2) {
    this.bytes = bytes2;
  }
  need(count) {
    if (count > this.bytes.length - this.offset)
      throw new Error(`Transaction hex truncated: need ${count} more byte(s) at offset ${this.offset}, ${this.bytes.length - this.offset} remaining`);
  }
  readBytes(count) {
    this.need(count);
    let slice = this.bytes.subarray(this.offset, this.offset + count);
    return this.offset += count, slice;
  }
  readU8() {
    return this.readBytes(1)[0];
  }
  readU32() {
    let slice = this.readBytes(4);
    return (slice[0] | slice[1] << 8 | slice[2] << 16 | slice[3] << 24) >>> 0;
  }
  readU64() {
    let slice = this.readBytes(8), value = 0n;
    for (let i = 7; i >= 0; i -= 1)
      value = value << 8n | BigInt(slice[i]);
    return value;
  }
  // Canonical CompactSize with the node's range bound: the shortest encoding
  // is mandatory and anything above MAX_SIZE throws, exactly like
  // ReadCompactSize. Lengths are validated against the remaining bytes by the
  // callers BEFORE any allocation or iteration.
  readCompactSize() {
    let first = this.readU8(), value;
    if (first < 253)
      value = first;
    else if (first === 253) {
      let slice = this.readBytes(2);
      if (value = slice[0] | slice[1] << 8, value < 253)
        throw new Error("Non-canonical CompactSize (0xfd form for value < 253)");
    } else if (first === 254) {
      if (value = this.readU32(), value < 65536)
        throw new Error("Non-canonical CompactSize (0xfe form for value < 0x10000)");
    } else {
      let big = this.readU64();
      if (big < 0x100000000n)
        throw new Error("Non-canonical CompactSize (0xff form for value < 2^32)");
      if (big > BigInt(MAX_SIZE))
        throw new Error(`CompactSize exceeds MAX_SIZE: ${big}`);
      value = Number(big);
    }
    if (value > MAX_SIZE)
      throw new Error(`CompactSize exceeds MAX_SIZE: ${value}`);
    return value;
  }
  /** Read a length prefix that must fit in the remaining bytes at `bytesPerItem`. */
  readCount(bytesPerItem, label) {
    let count = this.readCompactSize();
    if (count * bytesPerItem > this.bytes.length - this.offset)
      throw new Error(`Declared ${label} count ${count} does not fit in the remaining ${this.bytes.length - this.offset} byte(s)`);
    return count;
  }
  get finished() {
    return this.offset === this.bytes.length;
  }
  get position() {
    return this.offset;
  }
};
function readOutpoint(reader) {
  let txid = bytesToHex(reverseBytes(reader.readBytes(32))), vout = reader.readU32();
  return { txid, vout };
}
function readInput(reader) {
  let { txid, vout } = readOutpoint(reader), scriptLength = reader.readCount(1, "scriptSig"), scriptSigHex = bytesToHex(reader.readBytes(scriptLength)), sequence = reader.readU32();
  return { txid, vout, scriptSigHex, sequence };
}
function readOutput(reader) {
  let valueSats = reader.readU64(), scriptLength = reader.readCount(1, "scriptPubKey"), scriptPubKeyHex = bytesToHex(reader.readBytes(scriptLength));
  return { valueSats, scriptPubKeyHex };
}
var MIN_INPUT_SIZE = 41, MIN_OUTPUT_SIZE = 9;
function parseTransaction(hex2) {
  let reader = new ByteReader(hexToBytes(ensureHex(hex2, "transaction hex"))), version2 = reader.readU32() | 0, inputs = [], outputs = [], flags = 0, vinCount = reader.readCount(MIN_INPUT_SIZE, "input");
  if (vinCount === 0) {
    if (flags = reader.readU8(), flags !== 0) {
      let realVinCount = reader.readCount(MIN_INPUT_SIZE, "input");
      for (let i = 0; i < realVinCount; i += 1)
        inputs.push(readInput(reader));
      let voutCount = reader.readCount(MIN_OUTPUT_SIZE, "output");
      for (let i = 0; i < voutCount; i += 1)
        outputs.push(readOutput(reader));
    }
  } else {
    for (let i = 0; i < vinCount; i += 1)
      inputs.push(readInput(reader));
    let voutCount = reader.readCount(MIN_OUTPUT_SIZE, "output");
    for (let i = 0; i < voutCount; i += 1)
      outputs.push(readOutput(reader));
  }
  if (flags & SELDON_SPEND_FLAG) {
    if (flags !== SELDON_SPEND_FLAG || !isSeldonSpend({ version: version2, inputs }))
      throw new Error(`Invalid Seldon v1 transaction options (flags 0x${flags.toString(16)})`);
    flags = 0;
  } else if (isSeldonSpend({ version: version2, inputs }))
    throw new Error("Missing Seldon v1 transaction option (flag 0x04)");
  let vrefin = [], hasRefInputs = (flags & 2) !== 0;
  if (hasRefInputs) {
    flags ^= 2;
    let refCount = reader.readCount(36, "refinput");
    for (let i = 0; i < refCount; i += 1)
      vrefin.push(readOutpoint(reader));
    if (vrefin.length === 0)
      throw new Error("Superfluous reference inputs record (flag 0x02 with no reference inputs)");
  }
  if (flags & 1) {
    flags ^= 1;
    for (let input of inputs) {
      let stackSize = reader.readCount(1, "witness element"), stack = [];
      for (let i = 0; i < stackSize; i += 1) {
        let elementLength = reader.readCount(1, "witness bytes");
        stack.push(bytesToHex(reader.readBytes(elementLength)));
      }
      input.witness = stack;
    }
    if (hasRefInputs && !inputs.some(inputHasWitness))
      throw new Error("Superfluous witness record (flag 0x01 with no witness data)");
  }
  if (flags)
    throw new Error(`Unknown transaction optional data (flags 0x${flags.toString(16)})`);
  let locktime = reader.readU32();
  if (!reader.finished)
    throw new Error(`Trailing bytes after transaction (offset ${reader.position})`);
  return { version: version2, inputs, outputs, vrefin, locktime };
}
function serializeOutpoint(ref) {
  let txid = hexToBytes(ensureHex(ref.txid, "txid"));
  if (txid.length !== 32)
    throw new Error(`Invalid txid: expected 32 bytes, got ${txid.length}`);
  return concatBytes(reverseBytes(txid), u32LE(ref.vout));
}
function serializeCodecInput(input) {
  let scriptSig = hexToBytes(ensureHex(input.scriptSigHex ?? "", "scriptSigHex"));
  return concatBytes(serializeOutpoint(input), compactSize(scriptSig.length), scriptSig, u32LE(input.sequence ?? 4294967295));
}
function serializeCodecOutput(output) {
  let script2 = hexToBytes(ensureHex(output.scriptPubKeyHex, "scriptPubKeyHex"));
  return concatBytes(u64LE(output.valueSats), compactSize(script2.length), script2);
}
function inputHasWitness(input) {
  return (input.witness?.length ?? 0) > 0;
}
function serializeTransaction(tx, options = {}) {
  if (!Number.isInteger(tx.version) || tx.version < -2147483648 || tx.version > 2147483647)
    throw new Error(`Transaction version out of int32 range: ${tx.version}`);
  let vrefin = tx.vrefin ?? [];
  if (tx.version !== 3 && vrefin.length > 0)
    throw new Error(`vrefin requires transaction version 3 (got version ${tx.version})`);
  let withWitness = (options.includeWitness ?? !0) && tx.inputs.some(inputHasWitness), flags = (withWitness ? 1 : 0) | (vrefin.length > 0 ? 2 : 0) | (isSeldonSpend(tx) ? SELDON_SPEND_FLAG : 0), parts = [u32LE(tx.version >>> 0)];
  flags && parts.push(Uint8Array.of(0, flags)), parts.push(compactSize(tx.inputs.length));
  for (let input of tx.inputs)
    parts.push(serializeCodecInput(input));
  parts.push(compactSize(tx.outputs.length));
  for (let output of tx.outputs)
    parts.push(serializeCodecOutput(output));
  if (flags & 2) {
    parts.push(compactSize(vrefin.length));
    for (let ref of vrefin)
      parts.push(serializeOutpoint(ref));
  }
  if (withWitness)
    for (let input of tx.inputs) {
      let stack = input.witness ?? [];
      parts.push(compactSize(stack.length));
      for (let element of stack) {
        let bytes2 = hexToBytes(ensureHex(element, "witness element"));
        parts.push(compactSize(bytes2.length), bytes2);
      }
    }
  return parts.push(u32LE(tx.locktime)), bytesToHex(concatBytes(...parts));
}
function toDecoded(txOrHex) {
  return typeof txOrHex == "string" ? parseTransaction(txOrHex) : txOrHex;
}
function computeTxid(txOrHex) {
  let stripped = serializeTransaction(toDecoded(txOrHex), { includeWitness: !1 });
  return bytesToHex(reverseBytes(hash256(hexToBytes(stripped))));
}
var PSBT_MAGIC = Uint8Array.of(112, 115, 98, 116, 255);
var PSBT_IN_NON_WITNESS_UTXO = 0, PSBT_IN_WITNESS_UTXO = 1, PSBT_IN_PARTIAL_SIG = 2, PSBT_IN_SIGHASH_TYPE = 3, PSBT_IN_REDEEM_SCRIPT = 4, PSBT_IN_WITNESS_SCRIPT = 5, PSBT_IN_BIP32_DERIVATION = 6, PSBT_IN_FINAL_SCRIPTSIG = 7, PSBT_IN_FINAL_SCRIPTWITNESS = 8, PSBT_OUT_REDEEM_SCRIPT = 0, PSBT_OUT_WITNESS_SCRIPT = 1, PSBT_OUT_BIP32_DERIVATION = 2, INPUT_FIELD_NAMES = {
  [PSBT_IN_NON_WITNESS_UTXO]: "previous transaction",
  [PSBT_IN_WITNESS_UTXO]: "witness UTXO",
  [PSBT_IN_PARTIAL_SIG]: "partial signature",
  [PSBT_IN_SIGHASH_TYPE]: "sighash type",
  [PSBT_IN_REDEEM_SCRIPT]: "redeem script",
  [PSBT_IN_WITNESS_SCRIPT]: "witness script",
  [PSBT_IN_BIP32_DERIVATION]: "BIP32 derivation",
  [PSBT_IN_FINAL_SCRIPTSIG]: "final scriptSig",
  [PSBT_IN_FINAL_SCRIPTWITNESS]: "final script witness"
}, OUTPUT_FIELD_NAMES = {
  [PSBT_OUT_REDEEM_SCRIPT]: "redeem script",
  [PSBT_OUT_WITNESS_SCRIPT]: "witness script",
  [PSBT_OUT_BIP32_DERIVATION]: "BIP32 derivation"
};
var OP_TRUE_SCRIPT = Uint8Array.of(81);

// node_modules/@noble/hashes/utils.js
function isBytes2(a) {
  return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
}
function abytes2(value, length, title = "") {
  let bytes2 = isBytes2(value), len = value?.length, needsLen = length !== void 0;
  if (!bytes2 || needsLen && len !== length) {
    let prefix = title && `"${title}" `, ofLen = needsLen ? ` of length ${length}` : "", got = bytes2 ? `length=${len}` : `type=${typeof value}`, message = prefix + "expected Uint8Array" + ofLen + ", got " + got;
    throw bytes2 ? new RangeError(message) : new TypeError(message);
  }
  return value;
}
function aexists2(instance, checkFinished = !0) {
  if (instance.destroyed)
    throw new Error("Hash instance has been destroyed");
  if (checkFinished && instance.finished)
    throw new Error("Hash#digest() has already been called");
}
function aoutput2(out, instance) {
  abytes2(out, void 0, "digestInto() output");
  let min = instance.outputLen;
  if (out.length < min)
    throw new RangeError('"digestInto() output" expected to be of length >=' + min);
}
function clean2(...arrays) {
  for (let i = 0; i < arrays.length; i++)
    arrays[i].fill(0);
}
function createView2(arr) {
  return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
}
function rotr2(word2, shift) {
  return word2 << 32 - shift | word2 >>> shift;
}
var hasHexBuiltin = /* @ts-ignore */ typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function", hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function bytesToHex2(bytes2) {
  if (abytes2(bytes2), hasHexBuiltin)
    return bytes2.toHex();
  let hex2 = "";
  for (let i = 0; i < bytes2.length; i++)
    hex2 += hexes[bytes2[i]];
  return hex2;
}
var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
function asciiToBase16(ch) {
  if (ch >= asciis._0 && ch <= asciis._9)
    return ch - asciis._0;
  if (ch >= asciis.A && ch <= asciis.F)
    return ch - (asciis.A - 10);
  if (ch >= asciis.a && ch <= asciis.f)
    return ch - (asciis.a - 10);
}
function hexToBytes2(hex2) {
  if (typeof hex2 != "string")
    throw new TypeError("hex string expected, got " + typeof hex2);
  if (hasHexBuiltin)
    try {
      return Uint8Array.fromHex(hex2);
    } catch (error) {
      throw error instanceof SyntaxError ? new RangeError(error.message) : error;
    }
  let hl = hex2.length, al = hl / 2;
  if (hl % 2)
    throw new RangeError("hex string expected, got unpadded hex of length " + hl);
  let array = new Uint8Array(al);
  for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
    let n1 = asciiToBase16(hex2.charCodeAt(hi)), n2 = asciiToBase16(hex2.charCodeAt(hi + 1));
    if (n1 === void 0 || n2 === void 0) {
      let char = hex2[hi] + hex2[hi + 1];
      throw new RangeError('hex string expected, got non-hex character "' + char + '" at index ' + hi);
    }
    array[ai] = n1 * 16 + n2;
  }
  return array;
}
function concatBytes2(...arrays) {
  let sum = 0;
  for (let i = 0; i < arrays.length; i++) {
    let a = arrays[i];
    abytes2(a), sum += a.length;
  }
  let res = new Uint8Array(sum);
  for (let i = 0, pad = 0; i < arrays.length; i++) {
    let a = arrays[i];
    res.set(a, pad), pad += a.length;
  }
  return res;
}
function createHasher2(hashCons, info = {}) {
  let hashC = (msg, opts) => hashCons(opts).update(msg).digest(), tmp = hashCons(void 0);
  return hashC.outputLen = tmp.outputLen, hashC.blockLen = tmp.blockLen, hashC.canXOF = tmp.canXOF, hashC.create = (opts) => hashCons(opts), Object.assign(hashC, info), Object.freeze(hashC);
}
var oidNist2 = (suffix) => ({
  // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
  // Larger suffix values would need base-128 OID encoding and a different length byte.
  oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
});

// node_modules/@noble/hashes/_md.js
function Chi2(a, b, c) {
  return a & b ^ ~a & c;
}
function Maj2(a, b, c) {
  return a & b ^ a & c ^ b & c;
}
var HashMD3 = class {
  blockLen;
  outputLen;
  canXOF = !1;
  padOffset;
  isLE;
  // For partial updates less than block size
  buffer;
  view;
  finished = !1;
  length = 0;
  pos = 0;
  destroyed = !1;
  constructor(blockLen, outputLen, padOffset, isLE) {
    this.blockLen = blockLen, this.outputLen = outputLen, this.padOffset = padOffset, this.isLE = isLE, this.buffer = new Uint8Array(blockLen), this.view = createView2(this.buffer);
  }
  update(data) {
    aexists2(this), abytes2(data);
    let { view, buffer, blockLen } = this, len = data.length;
    for (let pos = 0; pos < len; ) {
      let take = Math.min(blockLen - this.pos, len - pos);
      if (take === blockLen) {
        let dataView = createView2(data);
        for (; blockLen <= len - pos; pos += blockLen)
          this.process(dataView, pos);
        continue;
      }
      buffer.set(data.subarray(pos, pos + take), this.pos), this.pos += take, pos += take, this.pos === blockLen && (this.process(view, 0), this.pos = 0);
    }
    return this.length += data.length, this.roundClean(), this;
  }
  digestInto(out) {
    aexists2(this), aoutput2(out, this), this.finished = !0;
    let { buffer, view, blockLen, isLE } = this, { pos } = this;
    buffer[pos++] = 128, clean2(this.buffer.subarray(pos)), this.padOffset > blockLen - pos && (this.process(view, 0), pos = 0);
    for (let i = pos; i < blockLen; i++)
      buffer[i] = 0;
    view.setBigUint64(blockLen - 8, BigInt(this.length * 8), isLE), this.process(view, 0);
    let oview = createView2(out), len = this.outputLen;
    if (len % 4)
      throw new Error("_sha2: outputLen must be aligned to 32bit");
    let outLen = len / 4, state = this.get();
    if (outLen > state.length)
      throw new Error("_sha2: outputLen bigger than state");
    for (let i = 0; i < outLen; i++)
      oview.setUint32(4 * i, state[i], isLE);
  }
  digest() {
    let { buffer, outputLen } = this;
    this.digestInto(buffer);
    let res = buffer.slice(0, outputLen);
    return this.destroy(), res;
  }
  _cloneInto(to) {
    to ||= new this.constructor(), to.set(...this.get());
    let { blockLen, buffer, length, finished, destroyed, pos } = this;
    return to.destroyed = destroyed, to.finished = finished, to.length = length, to.pos = pos, length % blockLen && to.buffer.set(buffer), to;
  }
  clone() {
    return this._cloneInto();
  }
}, SHA256_IV2 = /* @__PURE__ */ Uint32Array.from([
  1779033703,
  3144134277,
  1013904242,
  2773480762,
  1359893119,
  2600822924,
  528734635,
  1541459225
]);

// node_modules/@noble/hashes/sha2.js
var SHA256_K2 = /* @__PURE__ */ Uint32Array.from([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]), SHA256_W2 = /* @__PURE__ */ new Uint32Array(64), SHA2_32B2 = class extends HashMD3 {
  constructor(outputLen) {
    super(64, outputLen, 8, !1);
  }
  get() {
    let { A, B, C, D, E, F, G, H } = this;
    return [A, B, C, D, E, F, G, H];
  }
  // prettier-ignore
  set(A, B, C, D, E, F, G, H) {
    this.A = A | 0, this.B = B | 0, this.C = C | 0, this.D = D | 0, this.E = E | 0, this.F = F | 0, this.G = G | 0, this.H = H | 0;
  }
  process(view, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      SHA256_W2[i] = view.getUint32(offset, !1);
    for (let i = 16; i < 64; i++) {
      let W15 = SHA256_W2[i - 15], W2 = SHA256_W2[i - 2], s0 = rotr2(W15, 7) ^ rotr2(W15, 18) ^ W15 >>> 3, s1 = rotr2(W2, 17) ^ rotr2(W2, 19) ^ W2 >>> 10;
      SHA256_W2[i] = s1 + SHA256_W2[i - 7] + s0 + SHA256_W2[i - 16] | 0;
    }
    let { A, B, C, D, E, F, G, H } = this;
    for (let i = 0; i < 64; i++) {
      let sigma1 = rotr2(E, 6) ^ rotr2(E, 11) ^ rotr2(E, 25), T1 = H + sigma1 + Chi2(E, F, G) + SHA256_K2[i] + SHA256_W2[i] | 0, T2 = (rotr2(A, 2) ^ rotr2(A, 13) ^ rotr2(A, 22)) + Maj2(A, B, C) | 0;
      H = G, G = F, F = E, E = D + T1 | 0, D = C, C = B, B = A, A = T1 + T2 | 0;
    }
    A = A + this.A | 0, B = B + this.B | 0, C = C + this.C | 0, D = D + this.D | 0, E = E + this.E | 0, F = F + this.F | 0, G = G + this.G | 0, H = H + this.H | 0, this.set(A, B, C, D, E, F, G, H);
  }
  roundClean() {
    clean2(SHA256_W2);
  }
  destroy() {
    this.destroyed = !0, this.set(0, 0, 0, 0, 0, 0, 0, 0), clean2(this.buffer);
  }
}, _SHA2562 = class extends SHA2_32B2 {
  // We cannot use array here since array allows indexing by variable
  // which means optimizer/compiler cannot use registers.
  A = SHA256_IV2[0] | 0;
  B = SHA256_IV2[1] | 0;
  C = SHA256_IV2[2] | 0;
  D = SHA256_IV2[3] | 0;
  E = SHA256_IV2[4] | 0;
  F = SHA256_IV2[5] | 0;
  G = SHA256_IV2[6] | 0;
  H = SHA256_IV2[7] | 0;
  constructor() {
    super(32);
  }
};
var sha2562 = /* @__PURE__ */ createHasher2(
  () => new _SHA2562(),
  /* @__PURE__ */ oidNist2(1)
);

// src/protocol.js
var PROFILE = "e468453a7ce3124840362e08179105522e863beec1622da0ad572583154837a2", TESTNET = "000000c710413a4265a996d30c86043aedef6a563900f1bc43fea61d5b2dc77d", MAX = 2100000000000000000n, hex = bytesToHex2, bytes = hexToBytes2, join = concatBytes2, ascii = (s) => new TextEncoder().encode(s), text = (b) => new TextDecoder("utf-8", { fatal: !0 }).decode(b);
function check(value, message) {
  if (!value) throw new Error(message);
}
function uint(v, max = 4294967295) {
  return check(Number.isSafeInteger(v) && v >= 0 && v <= max, "Invalid unsigned integer"), v;
}
function units(value) {
  check(
    typeof value == "bigint" || Number.isSafeInteger(value) || typeof value == "string" && /^[1-9][0-9]{0,18}$/.test(value),
    "Expected exact integer base units"
  );
  let n = BigInt(value);
  return check(n > 0n && n <= MAX, "Invalid amount"), n;
}
function terms(amount, fee) {
  let net = units(amount), price = units(fee);
  return check(
    [10000000n, 20000000n, 40000000n, 80000000n, 160000000n].includes(price) && net + price <= MAX,
    "Invalid Seldon amount or fee"
  ), [net, price];
}
function hash(id) {
  return check(typeof id == "string" && /^[0-9a-f]{64}$/.test(id), "Expected a lowercase 32-byte hash"), bytes(id).reverse();
}
function le(n, size = 4) {
  let b = new Uint8Array(size), v = new DataView(b.buffer);
  return size === 8 ? v.setBigUint64(0, BigInt(n), !0) : size === 2 ? v.setUint16(0, uint(n, 65535), !0) : v.setUint32(0, uint(n), !0), b;
}
function network(genesis) {
  return hash(genesis), check(
    genesis !== "00000044d33c0c0ba019be5c0249730424a69cb4c222153322f68c6104484806",
    "Test networks only"
  ), genesis;
}
function script(hex2) {
  return check(
    typeof hex2 == "string" && /^(?:a914[0-9a-f]{40}87|5[123]20[0-9a-f]{64})$/.test(hex2),
    "Expected P2SH, AuthScript v1, PQ v2 or ECDSA v3"
  ), bytes(hex2);
}
function flag(value) {
  return check([!0, !1, 1, 0].includes(value), "Invalid Seldon flag"), value === !0 || value === 1;
}
async function nodeState(rpc2, genesis) {
  let info = await rpc2("getblockchaininfo", []);
  check(
    ["test", "testnet", "regtest"].includes(info.chain) && await rpc2("getblockhash", [0]) === genesis,
    "Unexpected test chain"
  );
  let activation = info.seldon;
  check(activation && uint(activation.activation_height) > 0, "Seldon is not scheduled");
  let pool = await rpc2("getseldonstate", [PROFILE]);
  return check(
    pool.protocol === "Seldon" && pool.version === 1 && pool.profile === PROFILE,
    "Wrong Seldon verifier"
  ), {
    activation: {
      ...activation,
      active_at_tip: flag(activation.active_at_tip),
      active_for_next_block: flag(activation.active_for_next_block)
    },
    pool: { ...pool, active: flag(pool.active) }
  };
}

// src/wasm-digest.js
var wasmDigest = "1268a2d0633456a08b1800fb442db20e1f6682b17eb004cbe1e77fd7dade84ab";

// src/wallet.js
var empty = new Uint8Array(), marker = ascii("SLD1"), version = 826559571, rowLengths = [0, 3598, 5230, 2761, 6419, 5262], word = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength).getBigUint64(0, !0);
function funding(previousTx, vout, txid = computeTxid(previousTx)) {
  check(computeTxid(previousTx) === txid, "Wrong funding transaction");
  let coin = parseTransaction(previousTx).outputs[uint(vout, 4294967294)];
  return check(coin, "Missing funding output"), {
    lock: script(coin.scriptPubKeyHex),
    value: coin.valueSats,
    descriptor: join(hash(txid), le(vout), le(coin.valueSats, 8))
  };
}
async function action(raw, txid, rpc2) {
  if (check(typeof raw == "string", "Missing raw transaction"), !raw.includes("534c4431")) return;
  let tx = parseTransaction(raw), out = tx.outputs[0];
  if (!out || !/^6a4d....534c4431/.test(out.scriptPubKeyHex)) return;
  let data = bytes(out.scriptPubKeyHex), kind = data[8], len = rowLengths[kind], deposit = kind === 1, body = data.slice(8, 8 + len);
  check(
    len && computeTxid(raw) === txid && data.length === 8 + len + (deposit ? 0 : 8) && data[2] + 256 * data[3] === data.length - 4 && tx.locktime === 0 && !tx.vrefin.length && tx.outputs.length === (kind === 3 ? 2 : 1),
    "Invalid Seldon transaction"
  );
  let context;
  if (deposit) {
    let input = tx.inputs[0];
    check(
      tx.version === 2 && tx.inputs.length === 1 && input.sequence === 4294967295 && out.valueSats === word(body.subarray(1)),
      "Invalid deposit"
    );
    let previous = await rpc2("getrawtransaction", [input.txid, !1]), coin = funding(previous, input.vout, input.txid);
    check(coin.value >= out.valueSats, "Invalid funding amount"), context = join(coin.descriptor, Uint8Array.of(coin.lock.length), coin.lock);
  } else {
    if (check(
      tx.version === version && !tx.inputs.length && out.valueSats === 0n,
      "Invalid private spend"
    ), kind === 3) {
      let payout = tx.outputs[1];
      check(
        payout.valueSats === word(body.subarray(1)) && hex(sha2562(script(payout.scriptPubKeyHex))) === hex(body.subarray(73, 105)),
        "Invalid payout"
      );
    }
    context = data.subarray(-8);
  }
  return { body, frame: join(hash(txid), le(len, 2), body, context) };
}
function encode(row, amount, fee, input, payout) {
  check(row.length > 0 && rowLengths[row[0]] === row.length, "No suitable notes for this payment");
  let data = join(marker, row, input ? empty : le(fee, 8)), outputs = [
    {
      valueSats: input ? amount : 0n,
      scriptPubKeyHex: hex(join(Uint8Array.of(106, 77), le(data.length, 2), data))
    }
  ];
  return payout && outputs.push({ valueSats: amount, scriptPubKeyHex: payout }), serializeTransaction({
    version: input ? 2 : version,
    inputs: input ? [input] : [],
    outputs,
    vrefin: [],
    locktime: 0
  });
}
async function instantiate(wasm) {
  let code = new Uint8Array(wasm).slice();
  check(hex(sha2562(code)) === wasmDigest, "Unexpected Seldon WASM binary"), check(globalThis.crypto?.getRandomValues, "Web Crypto is required");
  let { instance } = await WebAssembly.instantiate(code, {
    env: {
      random_bytes(ptr, len) {
        let view = new Uint8Array(instance.exports.memory.buffer, ptr, len);
        for (let i = 0; i < len; i += 65536)
          globalThis.crypto.getRandomValues(view.subarray(i, i + 65536));
      }
    }
  }), { buffer, run, memory } = instance.exports, alive = !0, close = () => {
    alive = !1, new Uint8Array(memory.buffer).fill(0);
  };
  function call(op, index = 0, input = empty) {
    check(alive, "Closed Seldon wallet"), check(input.length <= 2097152, "Seldon input exceeds page size");
    let ptr = buffer();
    new Uint8Array(memory.buffer, ptr, input.length).set(input);
    let len;
    try {
      len = run(op, index, input.length);
    } catch (e) {
      throw close(), e;
    }
    check(len >= 0, "Seldon operation failed (" + op + ")");
    let output = new Uint8Array(memory.buffer, ptr, len), result = output.slice();
    return output.fill(0), result;
  }
  return check(text(call(0)) === PROFILE, "Unexpected Seldon verifier"), { call, close };
}
async function createLocalWallet({
  wasm,
  seed,
  genesis = TESTNET,
  activationHeight = 10,
  accounts = 1
}) {
  check(seed instanceof Uint8Array && seed.length === 64, "Expected 64-byte BIP39 seed"), check(
    uint(accounts, 64) > 0 && uint(activationHeight, 2147483647) > 0,
    "Invalid account count or height"
  );
  let scope = join(hash(network(genesis)), le(activationHeight), bytes(PROFILE)), secret = new Uint8Array(seed), { call, close } = await instantiate(wasm).catch((error) => {
    throw secret.fill(0), error;
  }), records = /* @__PURE__ */ new Map(), busy = !1, tip = null, spends = /* @__PURE__ */ new Set(), pending2 = !1, closed = !1, index = (n) => uint(n, accounts - 1);
  function key(full, n) {
    let payload = join(scope, secret, le(index(n)));
    try {
      return call(full ? 11 : 10, 0, payload);
    } finally {
      payload.fill(0);
    }
  }
  function withKey(full, n, op, extra = empty) {
    let k = key(full, n), input = join(scope, k, extra);
    try {
      return call(op, 0, input);
    } finally {
      input.fill(0), k.fill(0);
    }
  }
  function exportKey(full, n) {
    let k = key(full, n);
    try {
      return (full ? "xsaudit1" : "xsview1") + hex(k);
    } finally {
      k.fill(0);
    }
  }
  function ready() {
    check(tip && !busy, "Sync the wallet before use");
  }
  function confirmed(txid) {
    ready();
    let payment = records.get(txid);
    return check(payment, "Payment missing from confirmed branch"), payment;
  }
  async function sync(rpc2) {
    check(!closed, "Closed Seldon wallet"), check(!busy, "Wallet scan already running");
    let missing = new Set(spends);
    busy = !0, tip = null, records.clear();
    try {
      let advance2 = function(end, last) {
        if (end < next) {
          check(end === next - 1 && last === parent, "Seldon page does not connect");
          return;
        }
        call(16, end, join(le(next), hash(parent), hash(last))), parent = last, next = end + 1;
      }, counts2 = function(state) {
        let totals = call(17);
        check(
          word(totals) === BigInt(uint(state.leaves, 2 ** 32)) && word(totals.subarray(8)) === BigInt(uint(state.spent, 2 ** 32)),
          "Incomplete Seldon history"
        );
      };
      var advance = advance2, counts = counts2;
      let { activation, pool } = await nodeState(rpc2, genesis);
      check(
        activation.activation_height === activationHeight && activation.active_for_next_block && uint(pool.height, 2147483647) >= activationHeight - 1,
        "Wrong activation height or tip"
      );
      let parent = await rpc2("getblockhash", [activationHeight - 1]), init = join(scope, secret, hash(parent));
      try {
        call(3, accounts, init);
      } finally {
        init.fill(0);
      }
      let next = activationHeight;
      async function apply(block, compact) {
        let { height: h, hash: id } = block;
        check(h === next && block.previousblockhash === parent, "Chain changed during scan");
        let frame = [le(h), hash(parent), hash(id)];
        for (let tx of block.tx) {
          let a = await action(tx.hex, tx.txid, rpc2);
          check(!compact || a, "Unexpected transaction in Seldon page"), a && (missing.delete(tx.txid), frame.push(a.frame), [2, 4, 5].includes(a.body[0]) && records.set(tx.txid, { height: h, blockhash: id, body: a.body }));
        }
        call(4, 0, join(...frame)), parent = id, next++;
      }
      if (pool.leaves === 0 && pool.spent === 0)
        advance2(pool.height, pool.blockhash);
      else if (pool.updates_max_blocks !== void 0) {
        let size = Math.min(4096, uint(pool.updates_max_blocks));
        for (check(size > 0, "Invalid Seldon range limit"); next <= pool.height; ) {
          let end = Math.min(next + size - 1, pool.height), page = await rpc2("getseldonupdates", [next, end]);
          check(
            page?.format === "seldon-updates-v1" && page.genesis === genesis && page.profile === PROFILE && page.activation_height === activationHeight && page.startheight === next && page.previousblockhash === parent && uint(page.endheight, end) >= next && Array.isArray(page.blocks) && page.blocks.length <= page.endheight - next + 1,
            "Invalid Seldon page or branch"
          );
          for (let block of page.blocks)
            check(
              uint(block.height, page.endheight) >= next && Array.isArray(block.tx) && block.tx.length > 0 && block.tx.length <= 256,
              "Invalid Seldon block order or action count"
            ), advance2(block.height - 1, block.previousblockhash), await apply(block, !0);
          advance2(page.endheight, page.blockhash), counts2(page);
        }
        counts2(pool);
      } else {
        let successor;
        for (; next <= pool.height; ) {
          let id = successor ?? await rpc2("getblockhash", [next]);
          hash(id);
          let block = await rpc2("getblock", [id, 2]);
          check(block.hash === id, "Chain changed during scan"), await apply(block, !1), successor = block.nextblockhash;
        }
      }
      return check(
        parent === pool.blockhash && await rpc2("getbestblockhash", []) === parent,
        "Chain changed during scan"
      ), call(5, pool.height, hash(parent)), tip = { height: pool.height, blockhash: parent }, pending2 = missing.size > 0, { ...tip };
    } catch (e) {
      throw records.clear(), closed || call(1), e;
    } finally {
      busy = !1;
    }
  }
  function spend(kind, amount, fee, to, n) {
    ready(), check(!pending2, "Reconcile the previous spend before spending again");
    let [net, price] = terms(amount, fee), dest = kind === 2 ? ascii(to) : script(to);
    kind === 2 && call(2, 0, join(scope.subarray(0, 32), dest));
    let row = call(
      8,
      index(n),
      join(Uint8Array.of(kind), new Uint8Array(36), le(price, 8), le(net, 8), dest)
    ), raw = encode(row, net, price, null, kind === 3 ? to : null);
    return spends.add(computeTxid(raw)), pending2 = !0, raw;
  }
  return Object.freeze({
    address: (n = 0) => text(withKey(!1, n, 12)),
    exportViewKey: (n = 0) => exportKey(!1, n),
    exportAuditKey: (n = 0) => exportKey(!0, n),
    sync,
    balance(n) {
      return ready(), JSON.parse(text(call(6, n === void 0 ? 4294967295 : index(n))));
    },
    transactions(skip = 0) {
      return ready(), JSON.parse(text(call(7, uint(skip))));
    },
    prepareDeposit(previousTx, vout, amount, fee, n = 0) {
      ready();
      let [net, price] = terms(amount, fee), coin = funding(previousTx, vout);
      check(coin.value === net + price, "Incorrect funding amount");
      let row = call(8, index(n), join(Uint8Array.of(1), coin.descriptor, le(net, 8), coin.lock));
      return encode(row, net, price, {
        txid: computeTxid(previousTx),
        vout,
        scriptSigHex: "",
        sequence: 4294967295
      });
    },
    send: (amount, fee, address, n = 0) => spend(2, amount, fee, address, n),
    withdraw: (amount, fee, payoutScriptHex, n = 0) => spend(3, amount, fee, payoutScriptHex, n),
    paymentProof(txid, n = 0) {
      let { body, height, blockhash } = confirmed(txid), data = withKey(!0, n, 14, body);
      try {
        return {
          txid,
          height,
          blockhash,
          genesis,
          profile: PROFILE,
          amount: String(word(data)),
          destination: text(data.subarray(8, -32)),
          proof: hex(data.subarray(-32))
        };
      } finally {
        data.fill(0);
      }
    },
    verifyPayment(txid, height, to, amount, proof) {
      let payment = confirmed(txid);
      if (payment.height !== height || !/^[0-9a-f]{64}$/.test(proof)) return !1;
      try {
        return word(call(15, 0, join(scope, ascii(to), bytes(proof), payment.body))) === units(amount);
      } catch {
        return !1;
      }
    },
    close() {
      closed = !0, secret.fill(0), spends.clear(), records.clear(), tip = null, close();
    }
  });
}

// src/worker.js
var wallet, pending = /* @__PURE__ */ new Map(), seq = 0;
function rpc(method, params) {
  return new Promise((resolve, reject) => {
    let request = ++seq;
    pending.set(request, { resolve, reject }), self.postMessage({ request, method, params });
  });
}
var operations = /* @__PURE__ */ new Set([
  "address",
  "balance",
  "transactions",
  "prepareDeposit",
  "send",
  "withdraw",
  "paymentProof",
  "verifyPayment",
  "exportViewKey",
  "exportAuditKey",
  "close"
]), queue = Promise.resolve();
self.onmessage = ({ data }) => {
  if (data.request !== void 0) {
    let p = pending.get(data.request);
    if (!p) return;
    pending.delete(data.request), data.error ? p.reject(new Error("Chain query failed")) : p.resolve(data.result);
    return;
  }
  let { id, method, args = [] } = data;
  queue = queue.then(async () => {
    try {
      let result;
      if (method === "open") {
        wallet?.close();
        try {
          wallet = await createLocalWallet(args[0]);
        } finally {
          args[0].seed.fill(0);
        }
      } else if (method === "sync") result = await wallet.sync(rpc);
      else if (operations.has(method)) result = wallet[method](...args);
      else throw new Error("Unknown wallet operation");
      self.postMessage({ id, result }), method === "close" && self.close();
    } catch {
      self.postMessage({ id, error: "Seldon worker operation failed" });
    }
  });
};
/*! Bundled license information:

@neuraiproject/neurai-create-transaction/dist/index.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/
