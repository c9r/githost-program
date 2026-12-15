# What the agents' image installs (githost crates/githostd/Dockerfile, less githostd, which plays no
# part in this), with the programs people are likeliest to add.
FROM node:24-trixie-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      bash build-essential ca-certificates curl git jq less openssh-client openssl pkg-config procps \
      python3 python3-pip python3-venv ripgrep sudo tini unzip xz-utils wget gh \
 && rm -rf /var/lib/apt/lists/*
RUN npm install -g bun deno wrangler && npm cache clean --force
RUN python3 -m venv /probe/venv && /probe/venv/bin/pip install -q requests httpx aiohttp uv \
 && ln -s /probe/venv/bin/uv /usr/local/bin/uv
RUN userdel -r node && useradd -m -u 1000 -s /bin/bash agent \
 && echo 'agent ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/agent && chmod 0440 /etc/sudoers.d/agent
COPY tools.sh trust.sh wire.sh /probe/
RUN chmod a+rx /probe/*.sh
USER agent
ENV HOME=/home/agent USER=agent LANG=C.UTF-8
WORKDIR /home/agent
ENTRYPOINT ["/usr/bin/tini", "--", "sleep", "3600"]
