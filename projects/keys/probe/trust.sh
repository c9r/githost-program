#!/bin/bash
# Makes the programs in a container trust the intercept's authority, then runs the rest of its line.
# The file is Cloudflare's, made when the container starts, so this can't be done in the image.
# BUNDLE=1 also names the system's list to runtimes that carry their own.
CA=/etc/cloudflare/certs/cloudflare-containers-ca.crt
for _ in $(seq 50); do [ -f $CA ] && break; sleep 0.2; done
sudo cp $CA /usr/local/share/ca-certificates/cloudflare-containers-ca.crt
sudo update-ca-certificates >/dev/null 2>&1
if [ "$BUNDLE" = 1 ]; then
  ALL=/etc/ssl/certs/ca-certificates.crt
  # Every one of these but Node's replaces the list, so each gets the whole list, never the one certificate.
  export NODE_EXTRA_CA_CERTS=$CA REQUESTS_CA_BUNDLE=$ALL SSL_CERT_FILE=$ALL CURL_CA_BUNDLE=$ALL GIT_SSL_CAINFO=$ALL PIP_CERT=$ALL DENO_TLS_CA_STORE=system,mozilla
fi
exec "$@"
