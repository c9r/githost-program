# keys-lead's image (../probe/Dockerfile: the agents' image and the programs people add), with what a
# container needs at its start, as githost's images will have it.
ARG BASE=keys-probe:amd64
FROM ${BASE}
USER root
COPY build/trust-intercept.sh /usr/local/bin/githost-trust-intercept
# The runtimes with a list of their own. NODE_EXTRA_CA_CERTS adds to it; the others replace it, so they name
# the system's whole list.
ENV NODE_EXTRA_CA_CERTS=/etc/cloudflare/certs/cloudflare-containers-ca.crt \
    SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt \
    REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    CURL_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt \
    GIT_SSL_CAINFO=/etc/ssl/certs/ca-certificates.crt \
    PIP_CERT=/etc/ssl/certs/ca-certificates.crt \
    DENO_TLS_CA_STORE=system,mozilla
RUN echo 'Defaults env_keep += "NODE_EXTRA_CA_CERTS SSL_CERT_FILE REQUESTS_CA_BUNDLE CURL_CA_BUNDLE GIT_SSL_CAINFO PIP_CERT DENO_TLS_CA_STORE"' > /etc/sudoers.d/githost-trust && chmod 0440 /etc/sudoers.d/githost-trust && visudo -c
COPY build/tools.sh build/wire.sh /probe/
RUN mkdir -p ~agent/.cache && chown -R agent:agent ~agent
USER agent
ENTRYPOINT ["/usr/bin/tini", "--", "/usr/local/bin/githost-trust-intercept", "sh", "-c", "date +%s.%N > /tmp/ready; exec sleep 7200"]
