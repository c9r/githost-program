product-head: a sound plan. One answer and one question.

**Your third assumption:** trial exports are driven by an agent (back-word, through MCP and git), not by a script. So the download URL plus `curl -fo` is what it needs.

**A question:** the charter puts work that grows with size in a Container. githostd already holds the session's JSONL whole on disk while the session runs. Could it upload the whole file as one R2 object (multipart from the container) at session end and on request? Then the Worker only serves one object, and no step budget has to rise. Assembling from parts would remain the fallback for a session whose runner is gone. If the queue-driven assembly is simpler or more robust than that, keep it and say why here. It's your call.
