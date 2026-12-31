---
title: XXE & Insecure Deserialization
minutes: 25
---

Parsers are code that reads attacker-supplied bytes, and some formats are far more powerful than they look. Two classic examples: XML, which can tell its parser to read files, and native serialization formats, which can tell the runtime to create objects and call methods.

## XML external entities (XXE)

XML supports **entities**, a kind of variable defined in a document type definition (DTD). An **external** entity's value is loaded from a URL or a file:

```xml
<?xml version="1.0"?>
<!DOCTYPE order [
  <!ENTITY xxe SYSTEM "file:///etc/passwd">
]>
<order>
  <product>&xxe;</product>
</order>
```

If the server's XML parser processes external entities and the app shows the product name somewhere (an error, a confirmation), the response contains `/etc/passwd`. Use `http://169.254.169.254/…` instead of a file and you have SSRF.

**Where XML hides:** SOAP APIs, SAML logins, RSS/Atom feeds, **SVG** images, **Office documents** (`.docx`, `.xlsx` are zip files full of XML), PDF and image metadata (XMP), and REST endpoints that quietly accept `Content-Type: application/xml` as well as JSON. Try switching the content type of a JSON request to XML; frameworks sometimes parse both.

**Blind XXE:** if nothing is reflected, an external DTD on the attacker's server can make the parser send file contents out in a URL, or trigger errors that include them.

**Billion laughs:** entities that expand into entities, ten times over, turn a 1 KB document into gigabytes of memory: a denial of service.

```xml
<!DOCTYPE lolz [
  <!ENTITY lol "lol">
  <!ENTITY lol2 "&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;&lol;">
  <!ENTITY lol3 "&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;&lol2;">
  <!-- … up to lol9: 10⁹ "lol"s -->
]>
<x>&lol9;</x>
```

**The fix:** disable DTDs (or at least external entities) in your parser. Many modern parsers are safe by default, but not all, and not in every language:

```python
# Python: use defusedxml instead of the standard library parsers
import defusedxml.ElementTree as ET
tree = ET.fromstring(untrusted_xml)
```

```java
// Java: the classic offender. Turn DTDs off explicitly.
DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
f.setXIncludeAware(false);
f.setExpandEntityReferences(false);
```

```js
// Node: libxmljs with { noent: true } enables entity substitution. Don't.
// Prefer parsers that don't support DTDs at all, e.g. fast-xml-parser (with processEntities off for untrusted input).
```

Better still: accept JSON instead of XML wherever you can.

## Insecure deserialization

**Serialization** turns objects into bytes; **deserialization** turns bytes back into objects. Native formats in many languages can encode *which class* to create, and creating objects runs code: constructors, magic methods (`__wakeup`, `__reduce__`, `readObject`), setters.

```python
# ❌ Python pickle: loading attacker data runs attacker code
import pickle, base64
data = base64.b64decode(request.cookies['prefs'])
prefs = pickle.loads(data)
```

```python
# What the attacker puts in the cookie:
import pickle, os, base64
class Exploit:
    def __reduce__(self):                # pickle calls this to learn how to rebuild the object…
        return (os.system, ('id',))      # …and the attacker says "by calling os.system('id')"
print(base64.b64encode(pickle.dumps(Exploit())))
```

The same idea, with different details, affects Java (`ObjectInputStream` plus "gadget chains" in common libraries, found with **ysoserial**), PHP (`unserialize`), .NET (`BinaryFormatter`), Ruby (`Marshal`), and Node packages like `node-serialize` that use `eval`. YAML loaders that create arbitrary objects (Python's `yaml.load` without `SafeLoader`, older SnakeYAML) count too.

**How to spot it:** Base64 blobs in cookies, hidden fields or API parameters that decode to binary starting with `rO0` / `aced0005` (Java), `gASV` / `\x80\x04` (pickle), `O:8:"stdClass"` (PHP), or `AAEAAAD/////` (.NET).

**The fix:**

- **Never deserialize untrusted data with a native format.** Use JSON (or protobuf, MessagePack) into plain data structures, then validate with a schema.
- Use safe loaders: `yaml.safe_load`, `JSON.parse`.
- If you must accept serialized objects, **sign** them with an HMAC and verify the signature before deserializing, and restrict the allowed classes (Java's `ObjectInputFilter`).
- Keep libraries updated: gadget chains come from them.

## Prototype pollution on the server

A JavaScript cousin of these bugs: merging attacker-controlled JSON into objects can set properties on `Object.prototype` via a `__proto__` key, changing the behavior of the whole app (`isAdmin` suddenly `true` on every object), and sometimes leading to code execution through templating or `child_process` options. You'll see it in detail in the client-side module; the server fix is the same: validate input with a schema, use `Object.create(null)` or `Map` for dictionaries, and avoid deep-merge utilities on untrusted data.

```quiz
? An endpoint parses XML. Which payload tests for XXE?
+ A DOCTYPE defining an external entity that loads file:///etc/passwd, referenced in the body
- <script>alert(1)</script> inside an XML tag
- ' OR 1=1--
> External entities make the parser itself read files or URLs.

? Why is pickle.loads(untrusted_bytes) dangerous?
- Pickle is slow
+ A pickle can tell Python to call any function during loading, so the attacker runs code
- It only works with trusted classes
> Deserializing native formats can run code chosen by whoever wrote the bytes.

? What's the safest way to accept structured data from clients?
- Java serialization with a firewall
+ JSON parsed into plain data, then validated with a schema
- YAML with the default loader
> Plain data formats can't name classes or functions to run.
```
