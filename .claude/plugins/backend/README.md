# backend

The owner's backend skills: conventions for Cloudflare Workers code built from Durable Objects composed of aspects, with DO SQL, D1, KV, Vectorize, queues, routing, clients and tests. Every agent in the program loads them, as `backend:<skill>`, and reaches for one when its work matches the skill's description.

They're clean, proven work on this stack, and they carry real weight when githost's architecture is decided: Domains composed of aspects, HTTP routes with typed errors, and each object's own queue and alarm for what must be ordered or scheduled, with everything else handled directly. They aren't a template. Whoever owns an area of githost judges where each pattern fits, and says why where it departs.

They're part of the program and public with it. What stays out of any public copy of this repository is personal and machine-specific information: home folder paths, email addresses, the owner's name.
